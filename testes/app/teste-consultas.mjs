import fs from "fs";
let src = fs.readFileSync(process.argv[2], "utf8");
src = src.replace(/^import \{[\s\S]*?\} from "[^"]+";$/gm, "");
// armazenamento falso
const mem = {};
const store = new Map();
const stubs = `
const __docs = globalThis.__docs;
const doc = (db, ...p) => { if (db && db.__col && !p.length) { const id = "id" + Math.random().toString(36).slice(2,8); return { __path: db.__col + "/" + id, id }; } return ({ __path: p.join("/"), id: p[p.length-1], __col: p.length%2===1 }); };
const collection = (db, ...p) => ({ __col: p.join("/") });
const serverTimestamp = () => ({ seconds: Math.floor(Date.now()/1000) });
const getDoc = async (r) => { const d = __docs.get(r.__path); return { exists: () => !!d, data: () => d ? JSON.parse(JSON.stringify(d), (k,v)=>v) : undefined, id: r.id }; };
const getDocs = async (c) => { const out=[]; for (const [k,v] of __docs) if (k.startsWith(c.__col+"/") && k.split("/").length===c.__col.split("/").length+1) out.push({ id:k.split("/").pop(), data:()=>JSON.parse(JSON.stringify(v)), ref:{__path:k} }); return { docs: out }; };
const merge = (a,b)=>{ const o={...a}; for (const k in b){ if (b[k] && typeof b[k]==="object" && !(b[k] instanceof Date) && b[k].seconds===undefined && o[k] && typeof o[k]==="object") o[k]=merge(o[k],b[k]); else o[k]=b[k]; } return o; };
const setDoc = async (r, v, o) => { __docs.set(r.__path, o && o.merge ? merge(__docs.get(r.__path)||{}, v) : v); };
const updateDoc = async (r, v) => { __docs.set(r.__path, merge(__docs.get(r.__path)||{}, v)); };
const deleteDoc = async (r) => { __docs.delete(r.__path); };
const writeBatch = () => { const ops=[]; return { set:(r,v,o)=>ops.push(()=>setDoc(r,v,o)), update:(r,v)=>ops.push(()=>updateDoc(r,v)), commit: async()=>{ for (const f of ops) await f(); } }; };
const initializeApp=()=>({}), getApps=()=>[], getApp=()=>({}), getFirestore=()=>({}), query=()=>({}), where=()=>({}), orderBy=()=>({}), fsLimit=()=>({}), onSnapshot=()=>()=>{}, initializeFirestore=()=>({}), persistentLocalCache=()=>({}), persistentMultipleTabManager=()=>({}), getDocFromServer=getDoc;
const getAuth=()=>({}), onAuthStateChanged=()=>{}, signInWithEmailAndPassword=()=>{}, createUserWithEmailAndPassword=()=>{}, signOut=()=>{}, GoogleAuthProvider=class{}, signInWithPopup=()=>{}, signInWithRedirect=()=>{}, getRedirectResult=()=>{}, sendPasswordResetEmail=()=>{}, EmailAuthProvider={}, reauthenticateWithCredential=()=>{}, deleteUser=()=>{};
`;
globalThis.__docs = store;
const ls = {}; globalThis.localStorage = { getItem:k=>k in ls?ls[k]:null, setItem:(k,v)=>{ls[k]=String(v)}, removeItem:k=>{delete ls[k]} };
globalThis.sessionStorage = { getItem:()=>null, setItem(){} };
globalThis.location = { search: "?ind=abcdef0123", origin: "https://x.github.io", pathname: "/App/" };
const _tmp = (await import("os")).tmpdir() + "/_c68_test.mjs";
fs.writeFileSync(_tmp, stubs + src);
const { FenixCore: F } = await import("file://" + _tmp.replace(/\\/g, "/") + "?" + Date.now());
let ok = 0, falhas = 0;
const t = (nome, cond) => { if (cond) ok++; else { falhas++; console.log("FALHOU:", nome); } };
const db = {};
const E = F.endereco, C = F.consultas, FN = F.funcoes;
// ---- endereço: abreviações ----
t("separar 'Rua Sergipe'", JSON.stringify(E.separarLogradouro("Rua Sergipe")) === JSON.stringify({ tipo: "R.", tipoExtenso: "Rua", nome: "Sergipe" }));
t("separar 'Avenida Doutor Silva'", E.separarLogradouro("Avenida Doutor Silva").tipo === "Av." && E.separarLogradouro("Avenida Doutor Silva").nome === "Doutor Silva");
t("separar abreviado 'R. Sergipe' e 'Pç. da Sé'", E.separarLogradouro("R. Sergipe").nome === "Sergipe" && E.separarLogradouro("Praça da Sé").tipo === "Pç.");
t("separar sem tipo", E.separarLogradouro("Sergipe").tipo === "" && E.separarLogradouro("Sergipe").nome === "Sergipe");
t("separar só 'Rodovia'", E.separarLogradouro("Rodovia").tipo === "Rod." && E.separarLogradouro("Rodovia").nome === "");
t("palavra que começa como tipo não vira tipo: 'Ruanda'", E.separarLogradouro("Ruanda 10").tipo === "");
t("abreviarTipo variações", E.abreviarTipo("RUA") === "R." && E.abreviarTipo("avenida") === "Av." && E.abreviarTipo("Praca") === "Pç." && E.abreviarTipo("xyz") === "");
t("montar", E.montarLogradouro("R.", "Sergipe") === "R. Sergipe" && E.montarLogradouro("", "Sergipe") === "Sergipe");
t("complemento Apartamento->Apto", E.abreviarComplemento("Apartamento 12, Bloco B") === "Apto 12, Bl. B");
t("títulos", E.abreviarTitulos("Avenida Doutor Silva") === "Avenida Dr. Silva");
t("html do endereço na ordem", (() => { const h = E.html(); const ord = E.CAMPOS.map(c => h.indexOf('data-end="' + c + '"')); return ord.every((v, i) => v > 0 && (i === 0 || v > ord[i - 1])); })());
// ---- APIs simuladas ----
const respostas = {};
globalThis.fetch = async (url) => {
  fetch.chamadas.push(url);
  for (const [pad, resp] of Object.entries(respostas)) if (url.includes(pad)) { if (resp === "erro") throw new Error("rede"); if (typeof resp === "number") return { ok: false, status: resp, json: async () => ({}) }; return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(resp)) }; }
  return { ok: false, status: 404, json: async () => ({}) };
};
fetch.chamadas = [];
const reset = () => { for (const k of Object.keys(respostas)) delete respostas[k]; fetch.chamadas.length = 0; for (const k of Object.keys(ls)) delete ls[k]; };
// CEP
reset(); respostas["viacep.com.br/ws/49010000"] = { logradouro: "Rua Sergipe", bairro: "Centro", localidade: "Aracaju", uf: "SE", ibge: "2800308" };
let r = await C.cep("49010-000");
t("cep viacep: tipo, nome, IBGE", r.tipoLogradouro === "R." && r.nomeLogradouro === "Sergipe" && r.codigoIBGE === "2800308" && r.cidade === "Aracaju" && r.logradouroCompleto === "R. Sergipe" && r.fontes.cidade === "viacep");
t("cep: não chama secundária quando completo", !fetch.chamadas.some(u => u.includes("brasilapi")));
fetch.chamadas.length = 0; await C.cep("49010000"); t("cep: cache evita nova chamada", fetch.chamadas.length === 0);
reset(); respostas["viacep.com.br"] = { erro: true }; respostas["brasilapi.com.br/api/cep/v2/49015000"] = { street: "Avenida Barão de Maruim", neighborhood: "São José", city: "Aracaju", state: "SE" }; respostas["servicodados.ibge.gov.br/api/v1/localidades/estados/SE/municipios"] = [{ id: 2800308, nome: "Aracaju" }];
r = await C.cep("49015000");
t("cep: ViaCEP vazio -> BrasilAPI + IBGE completa o código", r && r.tipoLogradouro === "Av." && r.codigoIBGE === "2800308" && r.fontes.codigoIBGE === "ibge" && r.fontes.cidade === "brasilapi-cep");
reset(); respostas["viacep.com.br"] = "erro"; respostas["brasilapi.com.br/api/cep"] = 500; r = await C.cep("49010000"); t("cep: tudo fora -> null", r === null);
let erro = null; try { await C.cep("123"); } catch (e) { erro = e; } t("cep inválido lança erro", !!erro);
// CNPJ
reset();
respostas["brasilapi.com.br/api/cnpj/v1/11222333000181"] = { razao_social: "EMPRESA TESTE LTDA", nome_fantasia: "", descricao_situacao_cadastral: "ATIVA", data_inicio_atividade: "2010-01-05", cnae_fiscal: 4321500, cnae_fiscal_descricao: "Instalação elétrica", cnaes_secundarios: [{ codigo: 4751201, descricao: "Comércio" }], natureza_juridica: "Sociedade Empresária Limitada", qsa: [{ nome_socio: "FULANO", qualificacao_socio: "Sócio-Administrador" }], ddd_telefone_1: "7932221234", email: "A@B.COM", cep: "49010000", descricao_tipo_de_logradouro: "RUA", logradouro: "SERGIPE", numero: "100", complemento: "SALA 2", bairro: "CENTRO", municipio: "ARACAJU", uf: "SE", codigo_municipio_ibge: 2800308 };
r = await C.cnpj("11.222.333/0001-81");
t("cnpj: razão, situação, CNAE, sócios", r.razaoSocial === "EMPRESA TESTE LTDA" && r.situacaoCadastral === "ATIVA" && r.cnaePrincipalCodigo === "4321500" && r.cnaesSecundarios.length === 1 && r.socios[0].nome === "FULANO" && r.email === "a@b.com");
t("cnpj: endereço separado e IBGE", r.endereco.tipoLogradouro === "R." && r.endereco.nomeLogradouro === "SERGIPE" && r.endereco.codigoIBGE === "2800308" && r.endereco.numero === "100" && r.endereco.cep === "49010000");
t("cnpj: completo não chama CNPJ.ws", !fetch.chamadas.some(u => u.includes("cnpj.ws")));
reset();
respostas["brasilapi.com.br/api/cnpj/v1/11222333000181"] = { razao_social: "EMPRESA TESTE LTDA", cep: "49010000", numero: "100", descricao_tipo_de_logradouro: "RUA", logradouro: "RUA", uf: "SE" };
respostas["publica.cnpj.ws/cnpj/11222333000181"] = { razao_social: "OUTRA RAZAO", natureza_juridica: { descricao: "Ltda" }, estabelecimento: { nome_fantasia: "FANTASIA", situacao_cadastral: "Ativa", tipo_logradouro: "RUA", logradouro: "SERGIPE", bairro: "CENTRO", cidade: { nome: "Aracaju", ibge_id: 2800308 }, estado: { sigla: "SE" }, cep: "49010000", atividade_principal: { id: "4321500", descricao: "Instalação elétrica" } } };
r = await C.cnpj("11222333000181");
t("cnpj: primária manda, secundária só completa", r.razaoSocial === "EMPRESA TESTE LTDA" && r.nomeFantasia === "FANTASIA" && r.endereco.nomeLogradouro === "SERGIPE" && r.endereco.bairro === "CENTRO" && r.fontes.razaoSocial === "brasilapi" && r.fontes.nomeFantasia === "cnpjws" && r.endereco.codigoIBGE === "2800308");
t("cnpj: logradouro só com o tipo vira vazio e é completado", r.endereco.nomeLogradouro !== "RUA");
reset(); respostas["brasilapi.com.br/api/cnpj"] = 500; respostas["publica.cnpj.ws"] = "erro"; r = await C.cnpj("11222333000181"); t("cnpj: tudo fora -> null", r === null);
erro = null; try { await C.cnpj("11222333000182"); } catch (e) { erro = e; } t("cnpj inválido lança erro", !!erro);
// ISBN
reset();
respostas["brasilapi.com.br/api/isbn/v1/9780306406157"] = { isbn: "9780306406157", title: "Livro Teste", authors: ["Autora A"], publisher: "Editora X", year: 2001, page_count: 200 };
respostas["googleapis.com/books/v1/volumes"] = { items: [{ volumeInfo: { title: "Outro titulo", subtitle: "Sub", authors: ["Z"], publisher: "Y", publishedDate: "2001-05-01", pageCount: 999, language: "pt", description: "Sinopse", categories: ["Ciência"], imageLinks: { thumbnail: "http://g/capa.jpg" } } }] };
r = await C.isbn("0-306-40615-2");
t("isbn: aceita ISBN-10 e usa o 13", r.isbn13 === "9780306406157" && r.isbn10 === "0306406152" && fetch.chamadas[0].includes("9780306406157"));
t("isbn: BrasilAPI manda; Google completa o vazio", r.titulo === "Livro Teste" && r.editora === "Editora X" && r.paginas === 200 && r.subtitulo === "Sub" && r.idioma === "pt" && r.sinopse === "Sinopse" && r.capaUrl === "https://g/capa.jpg" && r.fontes.titulo === "brasilapi-isbn" && r.fontes.idioma === "google-books");
reset(); respostas["openlibrary.org/api/books"] = { "ISBN:9780306406157": { title: "Open", authors: [{ name: "Ol" }], publishers: [{ name: "Pub" }], cover: { medium: "https://c/m.jpg" } } };
r = await C.isbn("9780306406157"); t("isbn: só a Open Library responde", r && r.titulo === "Open" && r.autores[0] === "Ol" && r.editora === "Pub" && r.capaUrl === "https://c/m.jpg");
erro = null; try { await C.isbn("9780306406158"); } catch (e) { erro = e; } t("isbn inválido lança erro", !!erro);
// GTIN
reset(); respostas["world.openfoodfacts.org"] = { status: 1, product: { product_name: "Leite", brands: "Marca", quantity: "1 L", ingredients_text: "leite", allergens: "en:milk" } };
respostas["world.openproductsfacts.org"] = { status: 1, product: { product_name: "X", brands: "Y", image_url: "https://img/x.jpg" } };
r = await C.gtin("4006381333931");
t("gtin: OFF manda, Open Products completa foto", r.nome === "Leite" && r.marca === "Marca" && r.fotoUrl === "https://img/x.jpg" && r.fontes.fotoUrl === "open-products-facts" && r.alergenicos === "milk");
reset(); respostas["world.openfoodfacts.org"] = { status: 0 }; r = await C.gtin("4006381333931"); t("gtin: não encontrado -> null", r === null);
erro = null; try { await C.gtin("4006381333932"); } catch (e) { erro = e; } t("gtin inválido lança erro", !!erro);
// FIPE, IBGE, outros
reset(); respostas["brasilapi.com.br/api/fipe/marcas/v1/carros"] = [{ nome: "Fiat", valor: 21 }]; let m = await C.fipe.marcas("carro"); t("fipe marcas", m[0].codigo === "21" && m[0].nome === "Fiat");
respostas["brasilapi.com.br/api/fipe/preco/v1/001004-9"] = [{ valor: "R$ 12.345,67", marca: "Fiat", modelo: "Uno", anoModelo: 2010, combustivel: "Gasolina", codigoFipe: "001004-9", mesReferencia: "novembro de 2026" }];
let p = await C.fipe.preco("001004-9"); t("fipe preço vira número", p[0].valor === 12345.67 && p[0].modelo === "Uno");
erro = null; try { await C.fipe.marcas("barco"); } catch (e) { erro = e; } t("fipe tipo inválido", !!erro);
reset(); respostas["localidades/estados?orderBy"] = [{ id: 28, sigla: "SE", nome: "Sergipe", regiao: { nome: "Nordeste" } }]; t("ibge estados", (await C.ibge.estados())[0].sigla === "SE");
respostas["estados/SE/municipios"] = [{ id: 2800308, nome: "Aracaju" }]; t("ibge código do município sem acento/caixa", (await C.ibge.codigoMunicipio("ARACAJU", "se")) === "2800308");
respostas["brasilapi.com.br/api/ncm/v1/85258919"] = { codigo: "8525.89.19", descricao: "Câmeras", data_inicio: "2022-04-01", data_fim: "9999-12-31" }; t("ncm", (await C.ncm("8525.89.19")).descricao === "Câmeras");
respostas["brasilapi.com.br/api/banks/v1/1"] = { code: 1, ispb: "00000000", name: "BCO DO BRASIL", fullName: "Banco do Brasil S.A." }; t("banco", (await C.banco("001")).nome === "BCO DO BRASIL");
respostas["brasilapi.com.br/api/ddd/v1/79"] = { state: "SE", cities: ["ARACAJU"] }; t("ddd", (await C.ddd("79")).uf === "SE");
respostas["servicodados.ibge.gov.br/api/v2/cnae/subclasses/4321500"] = [{ id: "4321500", descricao: "Instalação elétrica" }]; t("cnae", (await C.cnae("4321-5/00")).codigo === "4321500");
// ---- DOM falso: endereço e CNPJ ----
function el(attrs = {}, tag = "INPUT") { const a = { ...attrs }, ev = {}; return { tagName: tag, value: "", _a: a, getAttribute: k => (k in a ? a[k] : null), setAttribute(k, v) { a[k] = String(v); }, removeAttribute(k) { delete a[k]; }, addEventListener(e, f) { (ev[e] = ev[e] || []).push(f); }, dispatchEvent(e) { (ev[e.type] || []).forEach(f => f(e)); return true; }, _ev: ev }; }
globalThis.Event = class { constructor(t) { this.type = t; } }; globalThis.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
function raizCom(mapa) { const keys = Object.keys(mapa); return { querySelector(sel) { const m = /\[data-([a-z-]+)="([^"]+)"\]/.exec(sel); if (m) return mapa[m[1] + ":" + m[2]] || null; const m2 = /\[data-([a-z-]+)(?:=['"]?([^'"\]]+)['"]?)?\]/.exec(sel); if (m2) { if (m2[2]) return mapa[m2[1] + ":" + m2[2]] || null; return keys.some(k => k.startsWith(m2[1] + ":")) ? {} : null; } return null; }, querySelectorAll(sel) { const m = /\[data-([a-z-]+)\]/.exec(sel); return keys.filter(k => k.startsWith(m[1] + ":")).map(k => mapa[k]); } }; }
const mk = () => { const o = {}; for (const c of E.CAMPOS) o["end:" + c] = el({ "data-end": c }); return o; };
reset(); respostas["viacep.com.br/ws/49010000"] = { logradouro: "Rua Sergipe", bairro: "Centro", localidade: "Aracaju", uf: "SE", ibge: "2800308" };
let mapa = mk(); let raiz = raizCom(mapa); const ctl = E.ligar(raiz);
mapa["end:cep"].value = "49010000"; mapa["end:cep"].dispatchEvent({ type: "blur" }); await new Promise(r => setTimeout(r, 20));
t("endereço: preenche ao sair do CEP", mapa["end:logradouro"].value === "R." && mapa["end:endereco"].value === "Sergipe" && mapa["end:bairro"].value === "Centro" && mapa["end:cidade"].value === "Aracaju" && mapa["end:uf"].value === "SE" && mapa["end:ibge"].value === "2800308" && mapa["end:cep"].value === "49010-000");
t("endereço: nº e complemento ficam para o usuário", mapa["end:numero"].value === "" && mapa["end:complemento"].value === "");
mapa["end:numero"].value = "100"; mapa["end:bairro"]._a["data-fx-auto"] && delete mapa["end:bairro"]._a["data-fx-auto"]; mapa["end:bairro"].value = "Meu bairro";
const lido = ctl.ler(); t("ler(): objeto padrão", lido.cep === "49010000" && lido.tipoLogradouro === "R." && lido.nomeLogradouro === "Sergipe" && lido.logradouroCompleto === "R. Sergipe" && lido.numero === "100" && lido.bairro === "Meu bairro");
t("validar(): tudo certo", ctl.validar().length === 0); mapa["end:numero"].value = ""; t("validar(): falta nº", ctl.validar().join() === "Nº");
fetch.chamadas.length = 0; mapa["end:cep"].dispatchEvent({ type: "change" }); await new Promise(r => setTimeout(r, 20)); t("mesmo CEP não consulta de novo", fetch.chamadas.length === 0);
respostas["viacep.com.br/ws/49015000"] = { logradouro: "Avenida Barão de Maruim", bairro: "São José", localidade: "Aracaju", uf: "SE", ibge: "2800308" };
mapa["end:cep"].value = "49015000"; mapa["end:cep"].dispatchEvent({ type: "keydown", key: "Enter" }); await new Promise(r => setTimeout(r, 20));
t("CEP novo substitui tudo, até o que foi editado", mapa["end:endereco"].value === "Barão de Maruim" && mapa["end:logradouro"].value === "Av." && mapa["end:bairro"].value === "São José");
mapa["end:cep"].value = "00000000"; mapa["end:cep"].dispatchEvent({ type: "blur" }); await new Promise(r => setTimeout(r, 20)); t("CEP inexistente não apaga o que já está", mapa["end:endereco"].value === "Barão de Maruim");
ctl.limpar(); t("limpar()", mapa["end:endereco"].value === "");
// CNPJ liga campos e endereço
reset(); respostas["brasilapi.com.br/api/cnpj/v1/11222333000181"] = { razao_social: "EMPRESA TESTE LTDA", descricao_situacao_cadastral: "ATIVA", cnae_fiscal: 4321500, cnae_fiscal_descricao: "Instalação elétrica", natureza_juridica: "Ltda", cep: "49010000", descricao_tipo_de_logradouro: "RUA", logradouro: "SERGIPE", numero: "100", bairro: "CENTRO", municipio: "ARACAJU", uf: "SE", codigo_municipio_ibge: 2800308, ddd_telefone_1: "7932221234", email: "x@y.com" };
mapa = mk(); mapa["consulta:cnpj"] = el({ "data-consulta": "cnpj" }); mapa["cnpj:razaoSocial"] = el({ "data-cnpj": "razaoSocial" }); mapa["cnpj:cnaePrincipal"] = el({ "data-cnpj": "cnaePrincipal" }); mapa["cnpj:telefone"] = el({ "data-cnpj": "telefone" });
raiz = raizCom(mapa); const cc = C.ligar(raiz);
mapa["consulta:cnpj"].value = "11.222.333/0001-81"; mapa["consulta:cnpj"].dispatchEvent({ type: "blur" }); await new Promise(r => setTimeout(r, 30));
t("CNPJ preenche razão, CNAE e telefone", mapa["cnpj:razaoSocial"].value === "EMPRESA TESTE LTDA" && mapa["cnpj:cnaePrincipal"].value === "4321500 - Instalação elétrica" && mapa["cnpj:telefone"].value.includes("3222"));
t("CNPJ preenche o endereço (IBGE, logradouro, nº, bairro, cidade, UF, CEP)", mapa["end:ibge"].value === "2800308" && mapa["end:logradouro"].value === "R." && mapa["end:endereco"].value === "SERGIPE" && mapa["end:numero"].value === "100" && mapa["end:bairro"].value === "CENTRO" && mapa["end:cidade"].value === "ARACAJU" && mapa["end:uf"].value === "SE" && mapa["end:cep"].value === "49010-000");
mapa["consulta:cnpj"].value = "111"; fetch.chamadas.length = 0; mapa["consulta:cnpj"].dispatchEvent({ type: "blur" }); await new Promise(r => setTimeout(r, 20)); t("CNPJ inválido não consulta", fetch.chamadas.length === 0);
// ---- Ficha ----
const docFake = (m) => ({ querySelector: sel => { const x = /meta\[name="([^"]+)"\]/.exec(sel); return x && x[1] in m ? { getAttribute: () => m[x[1]] } : null; } });
t("catálogo A a S", FN.CATALOGO.length === 19 && FN.CATALOGO[0].letra === "A" && FN.CATALOGO[18].letra === "S");
const d1 = docFake({ "fenix-livro": "6.8", "fenix-ficha": "B,C,E,K", "fenix-ficha-off": "A,D,F,G,H,I,J,L,M,N,O,P,Q,R,S" });
let l = FN.ler(d1); t("ler: marcadas e recusadas", l.marcadas.join() === "B,C,E,K" && l.recusadas.length === 15 && l.naoPerguntadas.length === 0 && l.temSelo && l.livro === "6.8");
const d2 = docFake({ "fenix-livro": "6.2", "fenix-ficha": "B,E,F,H,I,J" });
l = FN.ler(d2); t("app antigo: sem 'off' -> restantes 'não perguntadas'", l.marcadas.length === 6 && l.recusadas.length === 0 && l.naoPerguntadas.includes("K") && l.naoPerguntadas.includes("A"));
t("diferença", JSON.stringify(FN.diferenca(d2, ["B", "E", "K"])) === JSON.stringify({ incluir: ["K"], excluir: ["F", "H", "I", "J"] }));
const mt = FN.metaTags(["B", "C", "K"]); t("metaTags", mt.includes('name="fenix-livro" content="7.3"') && mt.includes('name="fenix-ficha" content="B,C,K"') && mt.includes('name="fenix-ficha-off" content="A,D,E,F,G,H,I,J,L,M,N,O,P,Q,R,S"'));
t("situacao/texto", FN.situacao(d2).find(x => x.letra === "K").estado === "nao-perguntada" && FN.texto(d2).includes("Marcadas: B"));
t("ler sem meta nenhuma", FN.ler(docFake({})).temSelo === false && FN.ler(docFake({})).marcadas.length === 0);
t("exportados no FenixCore", !!F.funcoes && !!F.endereco && !!F.consultas);
console.log(ok + " ok, " + falhas + " falhas");
if (falhas) process.exitCode = 1;
