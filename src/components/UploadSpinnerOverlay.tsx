import MIcon from './MIcon';

interface UploadSpinnerOverlayProps {
  visible: boolean;
  fileName?: string;
}

const UploadSpinnerOverlay = ({ visible, fileName }: UploadSpinnerOverlayProps) => {
  if (!visible) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
      role="status"
      aria-live="polite"
    >
      <div
        className="rounded-xl px-8 py-6 flex flex-col items-center gap-4 shadow-2xl bg-ge-surface text-ge-on-surface min-w-[280px]"
      >
        <div className="ge-spinner" aria-hidden="true" />
        <div className="text-center">
          <p className="font-medium text-sm">Traitement du fichier en cours…</p>
          {fileName && (
            <p className="text-xs mt-1 text-ge-on-surface-variant">
              <MIcon name="description" size={14} className="align-middle mr-1" />
              {fileName}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadSpinnerOverlay;