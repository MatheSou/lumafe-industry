
// =============================================
// LUMAFE - MANUTENÇÃO INDUSTRIAL
// JAVASCRIPT - FUNCIONALIDADES DO SITE
// =============================================


// 1. MENU DE NAVEGAÇÃO RESPONSIVO
// =============================================

// Seleciona os elementos do menu de navegação.

const botaoMenu = document.getElementById("botao-menu");
const navegacao = document.getElementById("navegacao");

// Abre ou fecha o menu em dispositivos móveis.

if (botaoMenu && navegacao) {

    botaoMenu.addEventListener("click", function () {

        const menuAberto = navegacao.classList.toggle("ativo");

        botaoMenu.setAttribute("aria-expanded", menuAberto);

        botaoMenu.setAttribute(
            "aria-label",
            menuAberto ? "Fechar menu" : "Abrir menu"
        );

    });

    // Fecha o menu após selecionar uma seção do site.

    navegacao.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            navegacao.classList.remove("ativo");

            botaoMenu.setAttribute("aria-expanded", "false");
            botaoMenu.setAttribute("aria-label", "Abrir menu");

        });

    });

}


// 2. ATUALIZAÇÃO AUTOMÁTICA DO ANO
// =============================================

// Atualiza o ano dos direitos autorais no rodapé.

const anoAtual = document.getElementById("ano-atual");

if (anoAtual) {

    anoAtual.textContent = new Date().getFullYear();

}


// 3. FORMATAÇÃO DO CAMPO DE TELEFONE
// =============================================

// Aplica automaticamente a máscara de telefone,
// aceitando números fixos e celulares com DDD.

const campoTelefone = document.getElementById("telefone");

if (campoTelefone) {

    campoTelefone.addEventListener("input", function () {

        // Remove letras e caracteres especiais.

        let numero = campoTelefone.value
            .replace(/\D/g, "")
            .slice(0, 11);

        // Formatação para celulares.

        if (numero.length > 10) {

            numero = numero.replace(
                /^(\d{2})(\d{5})(\d{4})$/,
                "($1) $2-$3"
            );

            // Formatação para telefones fixos.

        } else if (numero.length > 6) {

            numero = numero.replace(
                /^(\d{2})(\d{4})(\d{1,4})$/,
                "($1) $2-$3"
            );

            // Formatação inicial do DDD.

        } else if (numero.length > 2) {

            numero = numero.replace(
                /^(\d{2})(\d+)/,
                "($1) $2"
            );

        } else if (numero.length > 0) {

            numero = "(" + numero;

        }

        campoTelefone.value = numero;

    });

}


// 4. CONTADOR DE CARACTERES DA MENSAGEM
// =============================================

// Exibe a quantidade de caracteres digitados
// pelo visitante no formulário de contato.

const campoMensagem = document.getElementById("mensagem");
const contador = document.getElementById("contador");

if (campoMensagem && contador) {

    campoMensagem.addEventListener("input", function () {

        contador.textContent =
            campoMensagem.value.length + "/700";

    });

}


// 5. FORMULÁRIO FALE CONOSCO
// =============================================

// Seleciona o formulário e o campo de status.

const formulario = document.getElementById("formulario-contato");

const statusFormulario =
    document.getElementById("status-formulario");

if (formulario) {

    formulario.addEventListener("submit", function (evento) {

        // Impede o recarregamento da página.

        evento.preventDefault();


        // 5.1. VALIDAÇÃO DO FORMULÁRIO
        // -------------------------------------

        // Verifica se os campos obrigatórios
        // foram preenchidos corretamente.

        if (!formulario.checkValidity()) {

            formulario.reportValidity();

            return;

        }


        // 5.2. CAPTURA DOS DADOS
        // -------------------------------------

        // Armazena as informações preenchidas
        // pelo visitante em cada campo.

        const nome =
            document.getElementById("nome").value.trim();

        const empresa =
            document.getElementById("empresa").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const telefone =
            document.getElementById("telefone").value.trim();

        const servico =
            document.getElementById("servico").value;

        const mensagem =
            document.getElementById("mensagem").value.trim();


        // 5.3. ORGANIZAÇÃO DA MENSAGEM
        // -------------------------------------

        // Monta a mensagem que será encaminhada
        // para o WhatsApp da LUMAFE.

        const texto =

            "*LUMAFE - Solicitação de atendimento*\n\n" +

            "Olá! Gostaria de solicitar um atendimento.\n\n" +

            "*Nome:* " + nome + "\n" +

            "*Empresa:* " + (empresa || "Não informada") + "\n" +

            "*E-mail:* " + email + "\n" +

            "*Telefone:* " + (telefone || "Não informado") + "\n" +

            "*Serviço de interesse:* " + servico + "\n\n" +

            "*Mensagem:*\n" + mensagem;


        // 5.4. INTEGRAÇÃO COM O WHATSAPP
        // -------------------------------------

        // Número oficial de contato da LUMAFE:
        // +55 (11) 99753-6604

        const numeroWhatsApp = "5511997536604";

        // Cria o endereço com a mensagem preenchida.
        // O encodeURIComponent permite utilizar
        // espaços, acentos e caracteres especiais.

        const enderecoWhatsApp =

            "https://wa.me/" +

            numeroWhatsApp +

            "?text=" +

            encodeURIComponent(texto);


        // 5.5. MENSAGEM DE STATUS
        // -------------------------------------

        // Informa ao visitante sobre o encaminhamento.

        if (statusFormulario) {

            statusFormulario.textContent =
                "Confirme o envio da sua mensagem no WhatsApp.";

        }


        // 5.6. ENVIO PARA O WHATSAPP
        // -------------------------------------

        // Abre o WhatsApp em uma nova aba.
        // O visitante deverá confirmar o envio.

        window.open(
            enderecoWhatsApp,
            "_blank",
            "noopener,noreferrer"
        );

    });

}
