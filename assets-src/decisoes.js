// Decisões de produto aplicadas por padrão (Wendel, 01/12/2026). Descritas em sistema/ux/AUDITORIA.md, seção 6 ("Decididas").
// Para voltar atrás numa delas: troque a chave para false e gere o portal de novo (python3 assets-src/build.py).
window.DECISOES = {
  loginCpf: true,                     // 1: login da equipe aceita CPF além do e-mail (CPF fictício de cada conta de demonstração)
  portaria3Toques: true,              // 2: "Quem trouxe" já vem preenchido (trocável) e o motivo da saída é opcional
  professorSoRelata: true,            // 3: o professor não vê Conselho Tutelar, medida do regimento nem impedimento
  sensivelPrimeiroCoordenacao: true,  // 4: violência e automutilação do professor saem sem comunicar a família; a coordenação avalia
  painelDirecaoSeparado: true,        // 5: Painel: "Precisa de você hoje" (da direção) no topo e "Acompanhar a equipe" embaixo
  financeiroSoDirSec: true,           // 6: financeiro da ficha só para direção e secretaria (também pelo endereço)
  avisoTrocaSecretaria: true          // 9: ponte e pedido do site avisam que a prévia entrou como Secretaria
};
