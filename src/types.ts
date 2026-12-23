export type Draft = {
  id: string;
  title: string;
  content: string;
  contentHtml?: string;
  updatedAt: string;
  finishedAt: string | null;
  formatting?: EssayFormatting;
};

export type EssayFormatting = {
  fontFamily: 'Georgia' | 'Times New Roman' | 'Arial' | 'Calibri' | 'Cambria' | 'Garamond';
  fontSize: number;
  lineSpacing: 'single' | '1.5' | 'double';
  bold: boolean;
  italic: boolean;
};

export type LocalProfile = {
  deviceId: string;
  nickname: string;
};

export type SyncStatus = 'saved' | 'saving' | 'synced' | 'offline' | 'error';
