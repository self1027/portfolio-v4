import React from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { Language } from '../types.ts';
const flows: Record<string, Record<Language, string[][]>> = {
  '/media/mermaid/megan-trimmer/export.png': {
    'pt-BR': [
      ['Interface', 'Prévia e seleção do corte'],
      ['Ponte IPC', 'Preload → processo principal'],
      ['FFprobe + FFmpeg', 'Copiar streams ou converter'],
      ['Clipe salvo', 'Progresso → pasta de saída'],
    ],
    'en-US': [
      ['Interface', 'Preview and trim selection'],
      ['IPC bridge', 'Preload → main validation'],
      ['FFprobe + FFmpeg', 'Stream copy or conversion'],
      ['Saved clip', 'Progress → output folder'],
    ],
  },
  "/media/mermaid/ascii/fig-2.png": {
    "pt-BR": [
      [
        "Captura",
        "Vídeo → pixels RGBA"
      ],
      [
        "Transferência",
        "ArrayBuffer transferível"
      ],
      [
        "Processamento",
        "Worker: luminância + LUT"
      ],
      [
        "Renderização",
        "Canvas 2D na interface"
      ]
    ],
    "en-US": [
      [
        "Capture",
        "Video → RGBA pixels"
      ],
      [
        "Transfer",
        "Transferable ArrayBuffer"
      ],
      [
        "Processing",
        "Worker: luminance + LUT"
      ],
      [
        "Rendering",
        "Canvas 2D in the UI"
      ]
    ]
  },
  "/media/mermaid/ttt/fig-1.png": {
    "pt-BR": [
      [
        "Cliente",
        "Solicita uma jogada"
      ],
      [
        "Servidor",
        "Valida turno e posição"
      ],
      [
        "Histórico",
        "Se 3 peças: remove a antiga"
      ],
      [
        "Sala",
        "Publica o novo estado"
      ]
    ],
    "en-US": [
      [
        "Client",
        "Requests a move"
      ],
      [
        "Server",
        "Validates turn & position"
      ],
      [
        "History",
        "At 3 marks: remove oldest"
      ],
      [
        "Room",
        "Broadcasts the new state"
      ]
    ]
  },
  "/media/mermaid/ttt/fig-2.png": {
    "pt-BR": [
      [
        "Socket",
        "Evento make_move"
      ],
      [
        "Validação",
        "Regras no servidor"
      ],
      [
        "Estado da partida",
        "Atualiza tabuleiro e turno"
      ],
      [
        "Broadcast",
        "Todos os clientes da sala"
      ]
    ],
    "en-US": [
      [
        "Socket",
        "make_move event"
      ],
      [
        "Validation",
        "Rules run on the server"
      ],
      [
        "Match state",
        "Updates board and turn"
      ],
      [
        "Broadcast",
        "All clients in the room"
      ]
    ]
  },
  "/media/mermaid/integra/fig-1.png": {
    "pt-BR": [
      [
        "Preparo inicial",
        "Modelos e sinais via internet"
      ],
      [
        "Acervo local",
        "Confere bundles por SHA-256"
      ],
      [
        "Tradutor pronto?",
        "Espera a resposta do serviço"
      ],
      [
        "Node + navegador",
        "Sem consultas externas"
      ]
    ],
    "en-US": [
      [
        "Initial setup",
        "Models and signs via internet"
      ],
      [
        "Local sign collection",
        "Checks bundles with SHA-256"
      ],
      [
        "Translator ready?",
        "Waits for service readiness"
      ],
      [
        "Node + browser",
        "Runs without external requests"
      ]
    ]
  },
  "/media/mermaid/integra/fig-3.png": {
    "pt-BR": [
      [
        "Captura PCM",
        "Web Audio → WebSocket"
      ],
      [
        "Transcrição local",
        "FFmpeg → Vosk"
      ],
      [
        "Fila e tradução",
        "12 blocos → Python local"
      ],
      [
        "Avatar e sinais",
        "Unity/WebGL + /dictionary/"
      ]
    ],
    "en-US": [
      [
        "PCM capture",
        "Web Audio → WebSocket"
      ],
      [
        "Local transcription",
        "FFmpeg → Vosk"
      ],
      [
        "Queue and translation",
        "12 blocks → local Python"
      ],
      [
        "Avatar and signs",
        "Unity/WebGL + /dictionary/"
      ]
    ]
  },
  "/media/mermaid/livro/fig-1.png": {
    "pt-BR": [
      [
        "Requisição",
        "Ano + número de protocolo"
      ],
      [
        "Modelo",
        "Sequelize: valida estrutura"
      ],
      [
        "Restrição única",
        "MySQL: UNIQUE(year, number)"
      ],
      [
        "Gravação",
        "Rejeita par duplicado"
      ]
    ],
    "en-US": [
      [
        "Request",
        "Year + protocol number"
      ],
      [
        "Model",
        "Sequelize: models the data"
      ],
      [
        "Unique constraint",
        "MySQL: UNIQUE(year, number)"
      ],
      [
        "Saving",
        "Rejects a duplicate pair"
      ]
    ]
  },
  "/media/mermaid/livro/fig-2.png": {
    "pt-BR": [
      [
        "Ação do usuário",
        "Alteração de registro"
      ],
      [
        "Hooks",
        "Evento do ciclo de vida"
      ],
      [
        "Registro de auditoria",
        "Autor, horário e alteração"
      ],
      [
        "Rastreabilidade",
        "Histórico por responsável"
      ]
    ],
    "en-US": [
      [
        "User action",
        "Record updated"
      ],
      [
        "Hooks",
        "Lifecycle event"
      ],
      [
        "Audit entry",
        "Author, time and change"
      ],
      [
        "Traceability",
        "History linked to a user"
      ]
    ]
  },
  "/media/mermaid/nobsdownloader/fig-1.png": {
    "pt-BR": [
      [
        "Solicitação",
        "URL e preset"
      ],
      [
        "Processo-filho",
        "spawn: yt-dlp"
      ],
      [
        "Monitoramento",
        "stdout / stderr e tamanho"
      ],
      [
        "Entrega ou interrupção",
        "Verifica limite de saída"
      ]
    ],
    "en-US": [
      [
        "Request",
        "URL and preset"
      ],
      [
        "Child process",
        "spawn: yt-dlp"
      ],
      [
        "Monitoring",
        "stdout / stderr and size"
      ],
      [
        "Deliver or interrupt",
        "Checks the output limit"
      ]
    ]
  },
  "/media/mermaid/nobsdownloader/fig-2.png": {
    "pt-BR": [
      [
        "Entrada",
        "Áudio em diretório temporário"
      ],
      [
        "Transcodificação",
        "FFmpeg em processo-filho"
      ],
      [
        "Arquivo de saída",
        "Formato e metadados"
      ],
      [
        "Limpeza",
        "Remove arquivos temporários"
      ]
    ],
    "en-US": [
      [
        "Input",
        "Audio in a temp directory"
      ],
      [
        "Transcoding",
        "FFmpeg child process"
      ],
      [
        "Output file",
        "Format and metadata"
      ],
      [
        "Cleanup",
        "Removes temporary files"
      ]
    ]
  }
};
export const TechnicalDiagram: React.FC<{ id: string; caption: string }> = ({ id, caption }) => {
  const { language } = useI18n();
  return (
    <figure className="flow">
      <ol>{flows[id][language].map(([label, detail]) => <li key={label}><strong>{label}</strong><span>{detail}</span></li>)}</ol>
      <figcaption>{caption}</figcaption>
    </figure>
  );
};
