// Feature: Promotions code
// Owner: 2410997
import { useEffect, useRef } from "react";

function AlreadyRedeemedDialog({ open, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <h3>Code already redeemed</h3>
      <p>
        You have already used this promo code. Each code can only be redeemed
        once per student.
      </p>
      <button type="button" className="btn" onClick={onClose}>
        OK
      </button>
    </dialog>
  );
}

export default AlreadyRedeemedDialog;
