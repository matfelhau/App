/* Tale til tekst med Nordlyd 1.7b, gjennom transcribe.cpp (MIT). MAYA starter programmet når du er ferdig med å snakke, og det avslutter når det har svart.
 * Bruk: maya-tale <modell> <tråder>. Inn på stdin: antall byte i ordlisten og linjeskift, så ordlisten (UTF-8, ett ord per linje), så lyden som WAV (16 kHz, mono, 16 bit).
 * Ordlisten og lyden går rett inn, så lyden aldri er på disken, og æ, ø og å ikke blir ødelagt på veien. Teksten kommer på stdout som UTF-8.
 * Bygges på GitHub sin Windows av .github/workflows/motor.yml, med nordlyd.patch. */
#include "transcribe.h"

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#    include <fcntl.h>
#    include <io.h>
#endif

#define MAKS_INN  (24u << 20)
#define MAKS_ORD  256
#define MAKS_LIST 16384
#define HZ        16000

static uint32_t tall(const unsigned char * p, int n) {
    uint32_t v = 0;
    for (int i = n - 1; i >= 0; i--) {
        v = v << 8 | p[i];
    }
    return v;
}

static int feil(const char * t) {
    fprintf(stderr, "maya-tale: %s\n", t);
    return 1;
}

/* Lang tale deles der det er stillest mellom 20 og 35 sekunder ut i biten, for tiden modellen bruker, vokser mer enn lengden på lyden. */
static int bit(const float * pcm, int n) {
    const int vindu = HZ * 3 / 10, steg = HZ / 50;
    int       best = 35 * HZ;
    float     minst = -1;
    if (n <= 40 * HZ) {
        return n;
    }
    for (int i = 20 * HZ; i + vindu <= 35 * HZ; i += steg) {
        float s = 0;
        for (int j = 0; j < vindu; j++) {
            s += pcm[i + j] * pcm[i + j];
        }
        if (minst < 0 || s < minst) {
            minst = s;
            best  = i + vindu / 2;
        }
    }
    return best;
}

int main(int argc, char ** argv) {
    if (argc != 3) {
        return feil("maya-tale <modell> <traader>");
    }
#ifdef _WIN32
    _setmode(_fileno(stdin), _O_BINARY);
    _setmode(_fileno(stdout), _O_BINARY);
#endif
    unsigned char * inn = malloc(MAKS_INN + 1);
    if (!inn) {
        return feil("minne");
    }
    size_t n = 0, r;
    while (n < MAKS_INN && (r = fread(inn + n, 1, MAKS_INN - n, stdin)) > 0) {
        n += r;
    }
    inn[n] = 0;

    /* Ordlisten */
    unsigned char * linje = memchr(inn, '\n', n < 8 ? n : 8);
    long            lengde = linje ? strtol((char *) inn, NULL, 10) : -1;
    if (lengde < 0 || lengde > MAKS_LIST || (size_t) (linje + 1 - inn) + (size_t) lengde + 44 > n) {
        return feil("ordliste");
    }
    static char  liste[MAKS_LIST + 1];
    const char * ord[MAKS_ORD];
    int          antall = 0;
    memcpy(liste, linje + 1, (size_t) lengde);
    for (char * p = strtok(liste, "\n"); p && antall < MAKS_ORD; p = strtok(NULL, "\n")) {
        ord[antall++] = p;
    }

    /* Lyden */
    const unsigned char * w = linje + 1 + lengde, *slutt = inn + n, *data = NULL;
    size_t                bytes = 0;
    int                   ok = 0;
    if (memcmp(w, "RIFF", 4) || memcmp(w + 8, "WAVE", 4)) {
        return feil("lyd");
    }
    for (const unsigned char * p = w + 12; slutt - p >= 8;) {
        size_t b = tall(p + 4, 4), rest = (size_t) (slutt - p) - 8;
        if (!memcmp(p, "data", 4)) {
            data  = p + 8;
            bytes = b < rest ? b : rest;
            break;
        }
        if (b > rest) {
            break;
        }
        if (!memcmp(p, "fmt ", 4) && b >= 16) {
            ok = tall(p + 8, 2) == 1 && tall(p + 10, 2) == 1 && tall(p + 12, 4) == 16000 && tall(p + 22, 2) == 16;
        }
        p += 8 + b + (b & 1);
    }
    if (!ok || !data || bytes < 2) {
        return feil("lyd");
    }
    int     prover = (int) (bytes / 2);
    float * pcm    = malloc((size_t) prover * sizeof(float));
    if (!pcm) {
        return feil("minne");
    }
    for (int i = 0; i < prover; i++) {
        pcm[i] = (float) (int16_t) tall(data + 2 * (size_t) i, 2) / 32768.0f;
    }

    struct transcribe_session_params sp;
    transcribe_session_params_init(&sp);
    sp.n_threads                    = atoi(argv[2]);
    struct transcribe_session * okt = NULL;
    transcribe_status           st  = transcribe_open(argv[1], NULL, &sp, &okt);
    if (st != TRANSCRIBE_OK) {
        return feil(transcribe_status_string(st));
    }
    struct transcribe_run_params k;
    transcribe_run_params_init(&k);
    k.language     = "nb"; /* Uten språk kan hele ordlisten komme ut som tekst. Engelsk forblir engelsk, se nordlyd.patch. */
    k.vocabulary   = antall ? ord : NULL;
    k.n_vocabulary = antall;
    for (int i = 0, m; i < prover && st == TRANSCRIBE_OK; i += m) {
        m  = bit(pcm + i, prover - i);
        st = transcribe_run(okt, pcm + i, m, &k);
        if (st == TRANSCRIBE_OK) {
            fputs(transcribe_full_text(okt), stdout);
            fputc('\n', stdout);
        }
    }
    fflush(stdout);
    transcribe_close(okt);
    free(pcm);
    free(inn);
    return st == TRANSCRIBE_OK ? 0 : feil(transcribe_status_string(st));
}
