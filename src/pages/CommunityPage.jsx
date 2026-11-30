import { useRef, useState } from 'react';
import { BrandMark } from '../site/Brand';
import './community.css';

const endpoint = 'https://codersa-crm.luicostasantana.chatgpt.site/api/community';
const elo = 'https://elo-codersa-community.luicostasantana.chatgpt.site';

const ideas = [
  ['Chegar a mais pessoas', 'Sites simples para divulgar serviços, campanhas e oportunidades de voluntariado.'],
  ['Organizar o dia a dia', 'Formulários e ferramentas para gerenciar inscrições, eventos e avisos em um só lugar.'],
  ['Liberar tempo da equipe', 'Automações para reduzir tarefas repetitivas e facilitar o acompanhamento dos atendimentos.'],
];

function CommunityForm() {
  const [result, setResult] = useState({ status: 'idle' });
  const requestInProgress = useRef(false);
  const submission = useRef(null);

  async function submit(event) {
    event.preventDefault();
    if (requestInProgress.current) return;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const phone = fields.phone.replace(/\D/g, '');
    if (phone.length < 10 || phone.length > 15) {
      setResult({ status: 'error', message: 'Informe um telefone ou WhatsApp com DDD.' });
      form.elements.phone.focus();
      return;
    }

    const snapshot = JSON.stringify(fields);
    if (submission.current?.snapshot !== snapshot) {
      submission.current = { snapshot, key: window.crypto.randomUUID() };
    }
    requestInProgress.current = true;
    setResult({ status: 'pending' });

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, submissionKey: submission.current.key }),
        signal: AbortSignal.timeout(22000),
      });
      const data = await response.json();
      if (!response.ok || data.ok !== true) {
        setResult({ status: 'error', message: data.error || 'Não foi possível confirmar o envio. Tente novamente.' });
        return;
      }
      form.reset();
      submission.current = null;
      setResult({ status: 'success', message: 'Proposta enviada. Se precisarmos conversar sobre o projeto, vamos usar os contatos informados.' });
    } catch {
      setResult({ status: 'error', message: 'Não foi possível confirmar o envio. Seus dados continuam no formulário para você tentar novamente.' });
    } finally {
      requestInProgress.current = false;
    }
  }

  const pending = result.status === 'pending';
  return <form className="community-form" onSubmit={submit} aria-busy={pending}>
    <fieldset disabled={pending} className="community-fields">
      <label>Seu nome<input name="name" autoComplete="name" maxLength={150} required /></label>
      <label>Nome da ONG, igreja ou iniciativa<input name="organization" autoComplete="organization" maxLength={150} required /></label>
      <label>Área de atuação<input name="sector" placeholder="Ex.: educação, cultura, assistência social" maxLength={120} required /></label>
      <label>E-mail de contato<input name="email" type="email" autoComplete="email" maxLength={180} required /></label>
      <label>Telefone ou WhatsApp com DDD<input name="phone" type="tel" autoComplete="tel" maxLength={32} required /></label>
      <label>Site ou rede social <small>(opcional)</small><input name="website" placeholder="Link ou @perfil" maxLength={300} /></label>
      <label className="community-full">Qual projeto você tem em mente?<textarea name="project" rows={5} maxLength={2500} placeholder="Conte o que vocês querem melhorar e quem seria beneficiado." required /></label>
      <div className="community-honeypot" aria-hidden="true" inert>
        <label>Deixe este campo em branco<input name="middleName" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="community-full community-submit">
        <p>A Codersa usará os dados para avaliar sua proposta e entrar em contato sobre o projeto.</p>
        <button type="submit" className="community-button">{pending ? 'Enviando…' : 'Enviar proposta'}</button>
      </div>
    </fieldset>
    <div aria-live="polite" aria-atomic="true">
      {result.message && <p className={'community-feedback ' + result.status}>{result.message}</p>}
    </div>
  </form>;
}

export default function CommunityPage() {
  return <article className="community-page">
    <section className="community-hero" aria-labelledby="community-heading">
      <div>
        <p className="community-label">Codersa Community</p>
        <h1 id="community-heading">Tecnologia a serviço <em>da nossa comunidade.</em></h1>
        <p>A Codersa Community é o braço comunitário da Codersa. Colocamos nossa experiência em engenharia à disposição de quem cuida de pessoas e transforma comunidades, em qualquer região.</p>
        <a href="#propor-projeto" className="community-button">Propor um projeto</a>
      </div>
      <div className="community-brand-panel" aria-hidden="true"><BrandMark /></div>
    </section>

    <section className="community-ideas" aria-labelledby="community-ideas-heading">
      <h2 id="community-ideas-heading">O que podemos construir juntos</h2>
      <p>Trabalhamos com ONGs, igrejas, coletivos de bairro e outras iniciativas comunitárias a partir de um desafio real da equipe.</p>
      <ul>{ideas.map(([title, description]) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ul>
      <div className="community-pilot">
        <div><h3>Elo Beta</h3><p>Veja nosso protótipo para igrejas com mural de avisos, agenda e inscrição em eventos. O Pix é simulado.</p></div>
        <a href={elo}>Experimentar o Elo Beta</a>
      </div>
    </section>

    <section className="community-intake" id="propor-projeto" aria-labelledby="community-form-heading">
      <div>
        <h2 id="community-form-heading">Faça seu projeto conosco, <em>sem custo.</em></h2>
        <p>Conte como uma solução digital ajudaria sua comunidade. A Codersa avalia as propostas e desenvolve os projetos selecionados de forma voluntária.</p>
      </div>
      <CommunityForm />
    </section>
  </article>;
}
