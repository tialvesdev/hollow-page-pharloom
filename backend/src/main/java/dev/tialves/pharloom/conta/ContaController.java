package dev.tialves.pharloom.conta;

import dev.tialves.pharloom.auth.AuthDtos;
import dev.tialves.pharloom.erro.ErroDeNegocio;
import dev.tialves.pharloom.usuario.UsuarioRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Dados da própria conta. Por enquanto, as respostas sobre spoiler do primeiro acesso. */
@RestController
@RequestMapping("/api/conta")
public class ContaController {

    public record RespostasDeSpoiler(
            @NotNull(message = "Diga se você quer evitar spoiler.") Boolean evita,
            Progresso.HollowKnight hollowKnight,
            Progresso.Silksong silksong) {}

    private final UsuarioRepository usuarios;

    public ContaController(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    @PutMapping("/spoilers")
    @Transactional
    public AuthDtos.Conta spoilers(@AuthenticationPrincipal UUID id, @Valid @RequestBody RespostasDeSpoiler r) {
        var usuario = usuarios.findById(id)
                .orElseThrow(() -> new ErroDeNegocio(HttpStatus.UNAUTHORIZED, "Sua sessão acabou. Entre de novo."));
        if (r.evita()) {
            Map<String, String> faltando = new LinkedHashMap<>();
            if (r.hollowKnight() == null) faltando.put("hollowKnight", "Diga até onde você jogou Hollow Knight.");
            if (r.silksong() == null) faltando.put("silksong", "Diga até onde você jogou Silksong.");
            if (!faltando.isEmpty()) {
                throw new ErroDeNegocio(HttpStatus.BAD_REQUEST, "Falta dizer até onde você jogou.", faltando);
            }
        }
        usuario.responderSpoilers(r.evita(), r.hollowKnight(), r.silksong());
        return AuthDtos.Conta.de(usuario);
    }
}
