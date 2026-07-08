import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const initialForm = {
  serialNumber: '',
  station: 'TEST_01',
  status: 'PASS'
};

export default function App() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [health, setHealth] = useState(null);

  const statusSummary = useMemo(() => {
    return items.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});
  }, [items]);

  async function loadData() {
    setLoading(true);
    setFeedback(null);

    try {
      const [healthResponse, listResponse] = await Promise.all([
        api.health(),
        api.listTestResults()
      ]);

      setHealth(healthResponse.data);
      setItems(listResponse.data);
    } catch (error) {
      setFeedback({ type: 'error', message: formatError(error) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const response = await api.createTestResult(form);
      setFeedback({
        type: 'success',
        message: `Registro criado com sucesso. HTTP ${response.status}`
      });
      setForm(initialForm);
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', message: formatError(error) });
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id, status) {
    setLoading(true);
    setFeedback(null);

    try {
      const response = await api.updateStatus(id, status);
      setFeedback({
        type: 'success',
        message: `Status atualizado. HTTP ${response.status}`
      });
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', message: formatError(error) });
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    setLoading(true);
    setFeedback(null);

    try {
      const response = await api.remove(id);
      setFeedback({
        type: 'success',
        message: `Registro removido. HTTP ${response.status}`
      });
      await loadData();
    } catch (error) {
      setFeedback({ type: 'error', message: formatError(error) });
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Módulo 5 · Integração Full Stack</p>
          <h1>Prática de integração Front-end + Back-end</h1>
          <p>
            Aplicação React consumindo uma API REST em C#, com tratamento de
            carregamento, sucesso, erros HTTP e CORS habilitado no backend.
          </p>
        </div>

        <div className="api-card">
          <span>API configurada</span>
          <strong>{api.baseUrl}</strong>
          <small>{health ? `Status: ${health.status}` : 'Verificando API...'}</small>
        </div>
      </section>

      <section className="grid two-columns">
        <form className="card" onSubmit={handleSubmit}>
          <h2>Novo resultado de teste</h2>

          <label>
            Serial number
            <input
              name="serialNumber"
              value={form.serialNumber}
              onChange={updateField}
              placeholder="Ex.: 400T0193A003"
            />
          </label>

          <label>
            Estação
            <input
              name="station"
              value={form.station}
              onChange={updateField}
              placeholder="Ex.: TEST_01"
            />
          </label>

          <label>
            Status
            <select name="status" value={form.status} onChange={updateField}>
              <option value="PASS">PASS</option>
              <option value="FAIL">FAIL</option>
              <option value="PENDING">PENDING</option>
            </select>
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Processando...' : 'Salvar via API'}
          </button>

          <p className="hint">
            Teste erros: envie serial vazio para 400 ou repita serial + estação para 409.
          </p>
        </form>

        <div className="card">
          <h2>Resumo</h2>
          <div className="summary">
            <div>
              <span>Total</span>
              <strong>{items.length}</strong>
            </div>
            <div>
              <span>PASS</span>
              <strong>{statusSummary.PASS || 0}</strong>
            </div>
            <div>
              <span>FAIL</span>
              <strong>{statusSummary.FAIL || 0}</strong>
            </div>
            <div>
              <span>PENDING</span>
              <strong>{statusSummary.PENDING || 0}</strong>
            </div>
          </div>

          {feedback && (
            <div className={`feedback ${feedback.type}`}>
              {feedback.message}
            </div>
          )}

          <button className="secondary" onClick={loadData} disabled={loading}>
            Recarregar dados
          </button>
        </div>
      </section>

      <section className="card">
        <h2>Resultados cadastrados</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Serial</th>
                <th>Estação</th>
                <th>Status</th>
                <th>Criado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.serialNumber}</td>
                  <td>{item.station}</td>
                  <td>
                    <span className={`badge ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>{new Date(item.createdAt).toLocaleString('pt-BR')}</td>
                  <td className="actions">
                    <button onClick={() => handleStatusChange(item.id, 'PASS')} disabled={loading}>
                      PASS
                    </button>
                    <button onClick={() => handleStatusChange(item.id, 'FAIL')} disabled={loading}>
                      FAIL
                    </button>
                    <button className="danger" onClick={() => handleDelete(item.id)} disabled={loading}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card learning-card">
        <h2>Pontos para observar na prática</h2>
        <ul>
          <li>O front-end não acessa o banco diretamente; ele consome a API.</li>
          <li>O contrato entre as camadas usa HTTP, JSON, endpoints e status codes.</li>
          <li>Erros 400 e 409 são tratados de forma diferente de erro 500.</li>
          <li>A URL da API é configurada por variável de ambiente no build do front-end.</li>
          <li>O CORS é liberado no back-end para as origens do front-end.</li>
        </ul>
      </section>
    </main>
  );
}

function formatError(error) {
  const status = error.status ? `HTTP ${error.status} — ` : '';
  return `${status}${error.message || 'Falha inesperada ao comunicar com a API.'}`;
}
