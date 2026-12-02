import { useRef, useState } from "react";
import { retrieveInvestment, getTicker } from "@/lib/api";
import { normalize } from "@/lib/format";
import FullscreenLoader from "@/components/FullscreenLoader";

export default function FileDropZone({ onChange }) {
  const inputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [label, setLabel] = useState("Upload your file");
  const [accept, setAccept] = useState("*");
  const [source, setSource] = useState("");

  const dragCounter = useRef(0);

  const handleDrop = (evt) => {
    evt.preventDefault();

    dragCounter.current = 0;
    setDragging(false);

    const droppedFile = evt.dataTransfer.files[0];

    if (droppedFile) setFile(droppedFile);
  };

  const handleDragOver = (evt) => {
    evt.preventDefault();
  };

  const handleDragEnter = (evt) => {
    evt.preventDefault();
    dragCounter.current += 1;
    if (dragCounter.current === 1) {
      setDragging(true);
    }
  };

  const handleDragLeave = (evt) => {
    evt.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) {
      setDragging(false);
    }
  };

  const handleFileSelected = (evt) => {
    setErrorMessage("");
    setSuccessMessage("");
    const selectedFile = evt.target.files[0];

    if (selectedFile) setFile(selectedFile);
  };

  const transform = async () => {
    if (!file) return;

    setLoading(true);

    try {
      const result = await onChange?.(source, file);
      if(result?.investments?.length) {
        setSuccessMessage(`${result.investments.length} investment${result.investments.length > 1 ? "s" : ""} uploaded successfully.`);
      } else {
        setSuccessMessage("No investment uploaded.");
      }
    } catch (err) {
      setErrorMessage("Failed to upload investments. Please try again.");
    } finally {
      setLoading(false);
      setFile(null);
    }
  };

  return (
    <>
      {loading && <FullscreenLoader />}
      {!loading && (
        <div>
          <div
            data-testid="transform-csv"
            className="bg-[#121212] border border-white/10 rounded-2xl p-6 sm:p-8 h-full flex flex-col min-h-[340px] gap-4"
          >
            <h2 className="font-display text-3xl tracking-tighter font-light text-center">
              Upload your investments
            </h2>
            <div className="flex flex-col items-center gap-4">
              <select
                className="sm:col-span-4 bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-white outline-none placeholder:text-white/20"
                onChange={(e) => {
                  setSource(e.target.value);
                  setLabel(`Upload your file from ${e.target.value}`);
                  setAccept(
                    e.target.value === normalize("Trade Republic")
                      ? ".csv"
                      : ".xlsx",
                  );
                }}
                value={source}
              >
                <option value="" className="text-black">
                  Select source
                </option>
                {["Trade Republic", "Saxo"].map((source) => (
                  <option
                    key={source}
                    value={normalize(source)}
                    className="text-black"
                  >
                    {source}
                  </option>
                ))}
              </select>
              <div
                id="file-drop-zone"
                className={`border rounded-3xl p-5 text-center cursor-pointer ${dragging ? "border-primary bg-light" : "border-secondary"}`}
                onClick={() => inputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
              >
                <input
                  ref={inputRef}
                  type="file"
                  hidden
                  accept={accept}
                  onChange={handleFileSelected}
                  disabled={!source}
                />

                <div className="fs-1 mb-3">📄</div>

                <h5>{label}</h5>

                <div className="text-muted">or click to select it</div>

                {file && (
                  <div className="alert alert-success mt-4 mb-0">
                    <strong>{file.name}</strong>
                    <br />
                    {(file.size / 1024).toFixed(1)} KB
                  </div>
                )}
              </div>
            </div>
            <button
              className="bg-white text-black font-medium text-sm px-4 py-1.5 rounded-full hover:bg-neutral-200 transition-colors active:scale-95 disabled:opacity-50 max-w-[150px] m-auto"
              disabled={!file}
              onClick={transform}
            >
              Upload
            </button>
            {errorMessage && (
              <div className="text-red-500 text-sm mt-2 text-center">
                {errorMessage}
              </div>
            )}
            {successMessage && (
              <div className="text-green-500 text-sm mt-2 text-center">
                {successMessage}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
