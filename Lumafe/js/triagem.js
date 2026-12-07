
// =====================================================
// LUMAFE - PRÉ-TRIAGEM
// Integração entre a triagem e o formulário de contato
// =====================================================

(function () {

    // Chaves utilizadas para armazenar os dados da triagem.

    const chaveSessao = "lumafe-triagem-concluida";
    const chaveDados = "lumafe-dados-triagem";

    const parametros = new URLSearchParams(window.location.search);

    const paginaSite =
        document.currentScript?.dataset.pagina === "site" ||
        !location.pathname.endsWith("triagem.html");


    // =============================================
    // 1. NORMALIZAÇÃO DOS NOMES DOS SERVIÇOS
    // =============================================

    // Evita problemas com diferenças de acentuação,
    // letras maiúsculas, espaços e hífens.

    function normalizar(texto) {

        return String(texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

    }


    // =============================================
    // 2. CONTROLE DA PÁGINA PRINCIPAL
    // =============================================

    if (paginaSite) {

        const entrada = parametros.get("entrada");

        let dados = {};

        // Recupera as informações armazenadas na triagem.

        try {

            dados = JSON.parse(
                sessionStorage.getItem(chaveDados) || "{}"
            );

        } catch (erro) {

            // Continua funcionando mesmo sem armazenamento.

        }


        // Recupera os dados pela URL ou pelo sessionStorage.

        const servico =
            parametros.get("servico") || dados.servico;

        const urgencia =
            parametros.get("urgencia") || dados.urgencia;


        const entradaValida =
            entrada === "explorar" ||
            entrada === "manutencao" ||
            Boolean(servico);

        let triagemConcluida = false;


        // Verifica se o visitante já passou pela triagem.

        try {

            triagemConcluida =
                sessionStorage.getItem(chaveSessao) === "sim";

            if (entradaValida) {

                sessionStorage.setItem(chaveSessao, "sim");

            }

        } catch (erro) {}


        // Encaminha para a triagem quando necessário.

        if (!triagemConcluida && !entradaValida) {

            window.location.replace(
                new URL("triagem.html", window.location.href)
            );

            return;

        }


        // =============================================
        // 3. PREENCHIMENTO AUTOMÁTICO DO FORMULÁRIO
        // =============================================

        if (entrada !== "explorar" && servico) {

            function preencherFormulario() {

                // Localiza o menu de serviços.

                const campoServico =
                    document.getElementById("servico") ||
                    document.querySelector('select[name="servico"]');

                const campoMensagem =
                    document.getElementById("mensagem");


                // Prioridades disponíveis na triagem.

                const prioridades = [

                    "Urgente — equipamento parado",

                    "Programada — manutenção planejada",

                    "Cotação — avaliação ou orçamento"

                ];


                // 3.1. Seleciona automaticamente o serviço.

                if (campoServico && servico) {

                    const opcaoEncontrada =
                        Array.from(campoServico.options)

                        .find(function (opcao) {

                            return opcao.value && (

                                normalizar(opcao.value) ===
                                normalizar(servico)

                                ||

                                normalizar(opcao.textContent) ===
                                normalizar(servico)

                            );

                        });


                    if (opcaoEncontrada) {

                        campoServico.value =
                            opcaoEncontrada.value;


                        // Informa ao navegador que o campo mudou.

                        campoServico.dispatchEvent(
                            new Event("change", {
                                bubbles: true
                            })
                        );

                    }

                }


                // 3.2. Preenche a prioridade na mensagem.
                // Não apaga mensagens já digitadas.

                if (
                    campoMensagem &&
                    !campoMensagem.value.trim() &&
                    prioridades.includes(urgencia)
                ) {

                    campoMensagem.value =

                        "Prioridade: " + urgencia +

                        "\n\nDescreva a necessidade da sua empresa: ";


                    // Atualiza o contador de caracteres.

                    campoMensagem.dispatchEvent(
                        new Event("input", {
                            bubbles: true
                        })
                    );

                }


                // Remove os dados temporários após o preenchimento.

                try {

                    sessionStorage.removeItem(chaveDados);

                } catch (erro) {}

            }


            // Executa somente quando o formulário estiver disponível.

            if (document.readyState === "loading") {

                document.addEventListener(

                    "DOMContentLoaded",

                    preencherFormulario,

                    { once: true }

                );

            } else {

                preencherFormulario();

            }

        } else if (entrada === "explorar") {

            // Limpa solicitações anteriores ao explorar o site.

            try {

                sessionStorage.removeItem(chaveDados);

            } catch (erro) {}

        }

        return;

    }


    // =============================================
    // 4. CONTROLE DAS ETAPAS DA TRIAGEM
    // =============================================

    const etapas = document.querySelectorAll(".etapa");

    const progresso = document.getElementById("progresso");

    const barras = progresso.querySelectorAll("span");

    const numeroEtapa =
        document.getElementById("etapa-numero");

    let servicoSelecionado = "";


    // Exibe a etapa escolhida pelo visitante.

    function mostrarEtapa(numero) {

        etapas.forEach(function (etapa, indice) {

            etapa.hidden = indice !== numero - 1;

        });


        // Atualiza a barra de progresso.

        barras.forEach(function (barra, indice) {

            barra.classList.toggle(

                "ativo",

                indice < numero

            );

        });


        numeroEtapa.textContent =

            "0" + numero + " / 03";


        progresso.setAttribute("aria-valuenow", numero);


        document.querySelector(

            "#etapa-" + numero + " h2"

        ).focus();

    }


    // =============================================
    // 5. INICIAR SOLICITAÇÃO DE MANUTENÇÃO
    // =============================================

    document.getElementById("iniciar-manutencao")

        .addEventListener("click", function () {

            mostrarEtapa(2);

        });


    // =============================================
    // 6. CAPTURA DO SERVIÇO SELECIONADO
    // =============================================

    document.getElementById("form-servico")

        .addEventListener("submit", function (evento) {

            evento.preventDefault();


            // Recupera o serviço selecionado na triagem.

            servicoSelecionado =

                new FormData(evento.currentTarget)
                    .get("servico");


            if (!servicoSelecionado) {

                return;

            }


            // Exibe o serviço selecionado no resumo.

            document.getElementById("resumo-servico")

                .textContent = servicoSelecionado;


            mostrarEtapa(3);

        });


    // =============================================
    // 7. RETORNAR À ETAPA ANTERIOR
    // =============================================

    document.querySelectorAll("[data-voltar]")

        .forEach(function (botao) {

            botao.addEventListener("click", function () {

                mostrarEtapa(

                    Number(botao.dataset.voltar)

                );

            });

        });


    // =============================================
    // 8. FINALIZAÇÃO DA TRIAGEM
    // =============================================

    document.getElementById("form-urgencia")

        .addEventListener("submit", function (evento) {

            evento.preventDefault();


            // Recupera a prioridade selecionada.

            const urgencia =

                new FormData(evento.currentTarget)
                    .get("urgencia");


            if (!servicoSelecionado || !urgencia) {

                return;

            }


            // 8.1. Armazena as escolhas na sessão.

            try {

                sessionStorage.setItem(

                    chaveDados,

                    JSON.stringify({

                        servico: servicoSelecionado,

                        urgencia: urgencia

                    })

                );


                sessionStorage.setItem(

                    chaveSessao,

                    "sim"

                );

            } catch (erro) {}


            // 8.2. Define a página de destino.

            const destino = new URL(

                "index.html",

                window.location.href

            );


            // 8.3. Envia também os dados pela URL.

            destino.searchParams.set(

                "entrada",

                "manutencao"

            );

            destino.searchParams.set(

                "servico",

                servicoSelecionado

            );

            destino.searchParams.set(

                "urgencia",

                urgencia

            );


            // 8.4. Direciona para o Fale Conosco.

            destino.hash = "contato";

            window.location.assign(destino.href);

        });

})();
