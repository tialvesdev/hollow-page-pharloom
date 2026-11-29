package dev.tialves.pharloom.conta;

/**
 * Até onde a pessoa jogou cada jogo, em ordem. Serve para esconder posts que falam de
 * partes que ela ainda não viu. Os nomes são de áreas que já aparecem no mapa, então
 * escolher um deles não entrega nada da história.
 */
public final class Progresso {

    private Progresso() {}

    public enum HollowKnight {
        NAO_JOGOU, // ainda não jogou
        INICIO, // Dirtmouth e Forgotten Crossroads
        GREENPATH, // Greenpath, Fungal Wastes e Fog Canyon
        CIDADE, // City of Tears
        MEIO, // Crystal Peak, Resting Grounds, Deepnest e Kingdom's Edge
        FINAL, // perto do fim
        TERMINOU
    }

    public enum Silksong {
        NAO_JOGOU,
        INICIO, // Moss Grotto e Bone Bottom
        ATO1, // ato 1, explorando o reino
        ATO2, // ato 2, já na Cidadela
        ATO3,
        TERMINOU
    }
}
