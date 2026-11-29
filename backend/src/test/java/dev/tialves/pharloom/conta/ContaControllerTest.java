package dev.tialves.pharloom.conta;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import dev.tialves.pharloom.usuario.UsuarioRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ContaControllerTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    UsuarioRepository usuarios;

    Cookie sessao;

    @BeforeEach
    void entrar() throws Exception {
        usuarios.deleteAll();
        sessao = mvc.perform(post("/api/auth/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"lira\",\"email\":\"lira@exemplo.test\",\"senha\":\"senha-forte-1\"}"))
                .andReturn()
                .getResponse()
                .getCookie("pharloom_sessao");
    }

    private org.springframework.test.web.servlet.ResultActions responder(String corpo) throws Exception {
        return mvc.perform(put("/api/conta/spoilers")
                .cookie(sessao)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo));
    }

    @Test
    void contaNovaAindaNaoRespondeuOsSpoilers() throws Exception {
        mvc.perform(get("/api/auth/eu").cookie(sessao))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spoilers").doesNotExist());
    }

    @Test
    void guardaAteOndeAPessoaJogou() throws Exception {
        responder("{\"evita\":true,\"hollowKnight\":\"TERMINOU\",\"silksong\":\"ATO1\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spoilers.evita").value(true))
                .andExpect(jsonPath("$.spoilers.silksong").value("ATO1"));

        mvc.perform(get("/api/auth/eu").cookie(sessao))
                .andExpect(jsonPath("$.spoilers.hollowKnight").value("TERMINOU"))
                .andExpect(jsonPath("$.spoilers.silksong").value("ATO1"));
    }

    @Test
    void quemNaoLigaParaSpoilerNaoPrecisaDizerOProgresso() throws Exception {
        responder("{\"evita\":false}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spoilers.evita").value(false))
                .andExpect(jsonPath("$.spoilers.silksong").doesNotExist());
    }

    @Test
    void quemEvitaSpoilerPrecisaDizerAteOndeJogou() throws Exception {
        responder("{\"evita\":true,\"hollowKnight\":\"CIDADE\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.silksong").exists());
    }

    @Test
    void semSessaoNaoResponde() throws Exception {
        mvc.perform(put("/api/conta/spoilers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"evita\":false}"))
                .andExpect(status().isUnauthorized());
    }
}
