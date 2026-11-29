package dev.tialves.pharloom.usuario;

import dev.tialves.pharloom.conta.Progresso;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    private UUID id;

    @Column(nullable = false, length = 24)
    private String nome;

    @Column(name = "nome_chave", nullable = false, length = 24)
    private String nomeChave;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "senha_hash", nullable = false, length = 100)
    private String senhaHash;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "evita_spoiler")
    private Boolean evitaSpoiler;

    @Enumerated(EnumType.STRING)
    @Column(name = "progresso_hk", length = 16)
    private Progresso.HollowKnight progressoHk;

    @Enumerated(EnumType.STRING)
    @Column(name = "progresso_silksong", length = 16)
    private Progresso.Silksong progressoSilksong;

    /** Quando a pessoa respondeu as perguntas do primeiro acesso; nulo se ainda não respondeu. */
    @Column(name = "primeiros_passos_em")
    private Instant primeirosPassosEm;

    protected Usuario() {}

    public Usuario(String nome, String email, String senhaHash) {
        this.id = UUID.randomUUID();
        this.nome = nome.trim();
        this.nomeChave = chaveDoNome(nome);
        this.email = normalizarEmail(email);
        this.senhaHash = senhaHash;
        this.criadoEm = Instant.now();
    }

    public static String chaveDoNome(String nome) {
        return nome.trim().toLowerCase(Locale.ROOT);
    }

    public static String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public String getSenhaHash() {
        return senhaHash;
    }

    public Instant getCriadoEm() {
        return criadoEm;
    }

    /** Quem não liga para spoiler não precisa dizer até onde jogou. */
    public void responderSpoilers(boolean evita, Progresso.HollowKnight hk, Progresso.Silksong silksong) {
        this.evitaSpoiler = evita;
        this.progressoHk = evita ? hk : null;
        this.progressoSilksong = evita ? silksong : null;
        this.primeirosPassosEm = Instant.now();
    }

    public Boolean getEvitaSpoiler() {
        return evitaSpoiler;
    }

    public Progresso.HollowKnight getProgressoHk() {
        return progressoHk;
    }

    public Progresso.Silksong getProgressoSilksong() {
        return progressoSilksong;
    }

    public boolean fezPrimeirosPassos() {
        return primeirosPassosEm != null;
    }
}
