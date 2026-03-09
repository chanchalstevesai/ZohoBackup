
const AdminNotes = ({ note, setNote, onSaveNote, savingNote }) => {
  return (
    <div className="card mb-3 shadow-sm border-0">
      <div className="card-header bg-light fw-bold">Admin Notes</div>

      <div className="card-body">
        <textarea
          className="form-control"
          rows="4"
          value={note}
          placeholder="Write notes..."
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="text-end mt-3">
          <button
            className="btn btn-primary btn-sm"
            onClick={onSaveNote}
            disabled={savingNote}
          >
            {savingNote ? "Saving..." : "Save Note"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminNotes;