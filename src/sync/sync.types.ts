export type WatermelonRecord = Record<string, unknown> & {
  id: string;
};

export type TableChanges = {
  created?: WatermelonRecord[];
  updated?: WatermelonRecord[];
  deleted?: string[];
};

export type SyncChanges = {
  lancamentos?: TableChanges;
  lancamento_fotos?: TableChanges;
};

export type SyncResponse = {
  changes: {
    lancamentos: Required<TableChanges>;
    lancamento_fotos: Required<TableChanges>;
  };
  timestamp: number;
};
