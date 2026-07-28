import { useEffect, useRef, useState } from "react";
import { buscarClientes } from "../../services/api";
import type { ClienteSugestao } from "../../types";
import "./ClienteSearch.css";

interface ClienteSearchProps {
  onSelect: (cliente: ClienteSugestao) => void;
}

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export function ClienteSearch({ onSelect }: ClienteSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ClienteSugestao[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const blurTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      buscarClientes(query)
        .then((data) => {
          if (!cancelled) setResults(data);
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => () => window.clearTimeout(blurTimeoutRef.current), []);

  function handleSelect(cliente: ClienteSugestao) {
    onSelect(cliente);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  function handleBlur() {
    blurTimeoutRef.current = window.setTimeout(() => setIsOpen(false), 150);
  }

  return (
    <div className="cliente-search">
      <label className="ui-field__label" htmlFor="cliente-search-input">
        Buscar cliente já cadastrado (opcional)
      </label>
      <input
        id="cliente-search-input"
        className="ui-input"
        type="text"
        placeholder="Nome, telefone ou e-mail..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsOpen(true)}
        onBlur={handleBlur}
        autoComplete="off"
      />
      {isOpen && query.trim().length >= MIN_QUERY_LENGTH && (
        <div className="cliente-search__dropdown">
          {isLoading && <div className="cliente-search__hint">Buscando...</div>}
          {!isLoading && results.length === 0 && (
            <div className="cliente-search__hint">Nenhum cliente encontrado.</div>
          )}
          {!isLoading &&
            results.map((cliente, index) => (
              <button
                type="button"
                key={`${cliente.cliente_telefone}-${index}`}
                className="cliente-search__item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(cliente)}
              >
                <span className="cliente-search__item-nome">{cliente.cliente_nome}</span>
                <span className="cliente-search__item-detalhe">
                  {cliente.cliente_telefone} · {cliente.veiculo_modelo} — {cliente.veiculo_placa}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
