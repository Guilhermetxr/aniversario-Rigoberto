import { firebaseConfig, SDK } from "./firebase-config.js";

const $ = (s) => document.querySelector(s);
const form = $("#form"), aviso = $("#aviso"), botao = $("#enviar");
const nome = $("#nome"), acomp = $("#acomp");
const vai = () => form.elements.vai.value === "sim";

let salvar;
async function conectar() {
  if (salvar) return salvar;
  if (!firebaseConfig.projectId) throw new Error("sem-config");
  const [{ initializeApp }, fs] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const db = fs.getFirestore(initializeApp(firebaseConfig));
  return (salvar = (dados) => fs.addDoc(fs.collection(db, "confirmacoes"), { ...dados, criadoEm: fs.serverTimestamp() }));
}

const limitar = (n) => Math.min(10, Math.max(0, Math.trunc(n) || 0));
document.querySelectorAll("[data-passo]").forEach((b) =>
  b.addEventListener("click", () => (acomp.value = limitar(+acomp.value + +b.dataset.passo))));
acomp.addEventListener("change", () => (acomp.value = limitar(+acomp.value)));

form.addEventListener("change", () => {
  $("#extra").hidden = !vai();
  botao.textContent = vai() ? "Confirmar presença" : "Enviar resposta";
});
nome.addEventListener("input", () => { nome.removeAttribute("aria-invalid"); aviso.textContent = ""; });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const dados = {
    nome: nome.value.trim(),
    vai: vai(),
    acompanhantes: vai() ? limitar(+acomp.value) : 0,
    recado: $("#recado").value.trim(),
  };
  if (dados.nome.length < 2) {
    aviso.textContent = "Escreva seu nome para a gente saber quem é.";
    nome.setAttribute("aria-invalid", "true");
    nome.focus();
    return;
  }
  botao.disabled = true;
  botao.textContent = "Enviando…";
  aviso.textContent = "";
  try {
    const gravar = await conectar();
    // sem internet o Firestore fica esperando; corta em 12s
    await Promise.race([gravar(dados), new Promise((_, r) => setTimeout(() => r(new Error("tempo")), 12000))]);
    $("#obrigado-titulo").textContent = dados.vai ? "Presença confirmada!" : "Que pena!";
    $("#obrigado-texto").textContent = dados.vai
      ? `${dados.nome}, te esperamos no dia 31/01. Não esqueça a roupa de banho.`
      : `${dados.nome}, obrigado por avisar. Vamos sentir sua falta.`;
    form.hidden = true;
    $("#obrigado").hidden = false;
    $("#obrigado").focus();
    if (dados.vai) window.confete?.();
  } catch (erro) {
    console.error(erro);
    aviso.textContent = erro.message === "sem-config"
      ? "As confirmações ainda não estão ativas. Sua resposta não foi salva."
      : "Não conseguimos salvar. Confira a internet e tente de novo.";
  } finally {
    botao.disabled = false;
    botao.textContent = vai() ? "Confirmar presença" : "Enviar resposta";
  }
});

$("#outra").addEventListener("click", () => {
  form.reset();
  $("#extra").hidden = false;
  botao.textContent = "Confirmar presença";
  $("#obrigado").hidden = true;
  form.hidden = false;
  nome.focus();
});
