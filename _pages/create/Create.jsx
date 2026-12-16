"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { SignInButton, useUser } from "@clerk/nextjs";
import { ArrowLeft, ImagePlus, LayoutGrid, Pin, RotateCcw, RotateCw } from "lucide-react";
import { useBoards } from "../../src/context/BoardsContext";
import { useToast } from "../../src/components/ToastProvider";
import { apiFetch } from "@/utils/apiFetch";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_IMAGE_EDGE = 8192;
const MAX_IMAGE_PIXELS = 24_000_000;

async function prepareImageFile(file, scale, rotation) {
  const normalizedRotation = ((rotation % 360) + 360) % 360;
  if (scale === 1 && normalizedRotation === 0) return file;
  if (typeof createImageBitmap !== "function") {
    throw new Error("Image editing is not supported by this browser.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const sourceWidth = bitmap.width;
    const sourceHeight = bitmap.height;
    if (!sourceWidth || !sourceHeight) {
      throw new Error("The selected image has invalid dimensions.");
    }

    const frameScale = scale < 1 ? 1 / scale : 1;
    const dimensionScale = Math.min(
      1,
      MAX_IMAGE_EDGE / (Math.max(sourceWidth, sourceHeight) * frameScale),
      Math.sqrt(MAX_IMAGE_PIXELS / (sourceWidth * sourceHeight * frameScale ** 2))
    );
    const width = Math.max(1, Math.round(sourceWidth * dimensionScale));
    const height = Math.max(1, Math.round(sourceHeight * dimensionScale));
    const frameWidth = Math.ceil(width * frameScale);
    const frameHeight = Math.ceil(height * frameScale);
    const radians = (normalizedRotation * Math.PI) / 180;
    const swapsDimensions = normalizedRotation === 90 || normalizedRotation === 270;
    const canvas = document.createElement("canvas");
    canvas.width = swapsDimensions ? frameHeight : frameWidth;
    canvas.height = swapsDimensions ? frameWidth : frameHeight;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not prepare the edited image.");

    const outputType = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
    if (outputType === "image/jpeg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(radians);
    context.scale(scale, scale);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, -width / 2, -height / 2, width, height);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => result
          ? resolve(result)
          : reject(new Error("Your browser could not prepare the edited image.")),
        outputType,
        0.9
      );
    });

    if (blob.size > MAX_IMAGE_SIZE) {
      throw new Error("The edited image is larger than 2 MB. Reduce its size and try again.");
    }

    const fileName = outputType === file.type
      ? file.name
      : `${file.name.replace(/\.[^.]+$/, "")}.png`;
    return new File([blob], fileName, { type: blob.type, lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}

const Create = () => {
  const { user, isLoaded } = useUser();
  const { boards, isReady, createBoard, togglePostInBoard } = useBoards();
  const { showToast } = useToast();
  const imageInputRef = useRef(null);
  const [activeType, setActiveType] = useState("pin");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageFileName, setImageFileName] = useState("");
  const [imageRotation, setImageRotation] = useState(0);
  const [imageScale, setImageScale] = useState(1);
  const [boardId, setBoardId] = useState("");
  const [boardName, setBoardName] = useState("");
  const [boardDescription, setBoardDescription] = useState("");
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePinSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.set("title", title);
      formData.set("description", description);
      if (imageFile) {
        formData.set("imageFile", await prepareImageFile(imageFile, imageScale, imageRotation));
      } else {
        formData.set("imageUrl", imageUrl);
      }

      const response = await apiFetch("/api/posts", {
        method: "POST",
        body: formData,
      }, { notify: false });
      if (response.redirected) {
        throw new Error("Please sign in again before creating a post.");
      }

      if (!response.headers.get("content-type")?.includes("application/json")) {
        console.error("Post creation returned a non-JSON response.");
        throw new Error("The server returned an unexpected response. Please try again.");
      }

      let result;
      try {
        result = await response.json();
      } catch (error) {
        console.error("Could not read the post creation response:", error);
        throw new Error("The server response could not be read. Please try again.");
      }
      if (!response.ok) {
        throw new Error(
          typeof result?.error === "string" ? result.error : "Your post could not be created."
        );
      }
      if (!result?.post?.id) {
        throw new Error("The post could not be confirmed. Please refresh and try again.");
      }

      if (boardId && result.post?.id) togglePostInBoard(boardId, result.post.id);
      setTitle("");
      setDescription("");
      setImageUrl("");
      setImageFile(null);
      setImageFileName("");
      setImageRotation(0);
      setImageScale(1);
      if (imageInputRef.current) imageInputRef.current.value = "";
      showToast(
        boardId ? "Your post was created and saved to your board." : "Your post was created.",
        "success"
      );
    } catch (error) {
      console.error("Post creation failed:", error);
      const message = error instanceof TypeError
        ? "Could not connect to Kitty. Check your connection and try again."
        : error instanceof Error
          ? error.message
          : "Your post could not be created.";
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) {
      showToast("Choose a JPG, PNG, GIF, or WebP image.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      showToast("Choose an image smaller than 2 MB.", "error");
      event.target.value = "";
      return;
    }

    event.target.value = "";
    setIsPreparingImage(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setIsPreparingImage(false);
        showToast("The selected image could not be read.", "error");
        return;
      }
      setImageUrl(reader.result);
      setImageFile(file);
      setImageFileName(file.name);
      setImageRotation(0);
      setImageScale(1);
      setIsPreparingImage(false);
      showToast("Photo ready to add to your post.", "success");
    };
    reader.onerror = () => {
      console.error("Image upload read failed:", reader.error);
      setIsPreparingImage(false);
      showToast("The selected image could not be read.", "error");
    };
    try {
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Image upload could not be started:", error);
      setIsPreparingImage(false);
      showToast("The selected image could not be read.", "error");
    }
  };

  const handleBoardSubmit = (event) => {
    event.preventDefault();
    if (!boardName.trim()) {
      showToast("Enter a name for your board.", "error");
      return;
    }

    try {
      const newBoardId = createBoard({ name: boardName, description: boardDescription });
      if (!newBoardId) throw new Error("Your board could not be created.");
      setBoardName("");
      setBoardDescription("");
      setBoardId(newBoardId);
      showToast("Board created. Find it in your profile.", "success");
    } catch (error) {
      console.error("Board creation failed:", error);
      showToast(
        error instanceof Error ? error.message : "Your board could not be created.",
        "error"
      );
    }
  };

  if (!isLoaded || (user && !isReady))   return <div className="kitty-create-page" role="status">Loading your Kitty account…</div>;

  if (!user) {
    return (
      <section className="kitty-create-page">
        <Link href="/explore" className="kitty-create-back"><ArrowLeft size={16} /> Explore ideas</Link>
        <div className="kitty-create-signin">
          <ImagePlus size={34} aria-hidden="true" />
          <h1>Sign in to create</h1>
          <p>Share a favorite photo or make a board for the things you love.</p>
          <SignInButton mode="modal"><button type="button" className="kitty-primary-button">Sign in</button></SignInButton>
        </div>
      </section>
    );
  }

  return (
    <section className="kitty-create-page">
      <Link href="/explore" className="kitty-create-back"><ArrowLeft size={16} /> Back to Explore</Link>
      <header className="kitty-create-heading">
        <span className="kitty-create-eyebrow">Make something yours</span>
        <h1>Create</h1>
        <p>Share a moment or start a new collection.</p>
      </header>

      <div className="kitty-create-tabs" role="tablist" aria-label="Choose what to create">
        <button type="button" role="tab" aria-selected={activeType === "pin"} className={activeType === "pin" ? "active" : ""} onClick={() => setActiveType("pin")}>
          <Pin size={16} /> Pin
        </button>
        <button type="button" role="tab" aria-selected={activeType === "board"} className={activeType === "board" ? "active" : ""} onClick={() => setActiveType("board")}>
          <LayoutGrid size={16} /> Board
        </button>
      </div>

      {activeType === "pin" ? (
        <form className="kitty-create-form" onSubmit={handlePinSubmit}>
          <div className="kitty-create-media">
            <div className={`kitty-create-preview${imageFile?.type === "image/jpeg" ? " kitty-jpeg-preview" : ""}`}>
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Post preview"
                  style={{ transform: `rotate(${imageRotation}deg) scale(${imageScale})` }}
                />
              ) : (
                <div><ImagePlus size={30} /><span>Add a photo URL or upload an image</span></div>
              )}
            </div>
            {imageFile && (
              <div className="kitty-image-editor" aria-label="Adjust uploaded image">
                <div className="kitty-image-editor-actions">
                  <button
                    type="button"
                    onClick={() => setImageRotation((rotation) => (rotation + 270) % 360)}
                    aria-label="Rotate image left"
                  >
                    <RotateCcw size={16} /> Rotate left
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageRotation((rotation) => (rotation + 90) % 360)}
                    aria-label="Rotate image right"
                  >
                    <RotateCw size={16} /> Rotate right
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImageRotation(0); setImageScale(1); }}
                  >
                    Reset
                  </button>
                </div>
                <label className="kitty-image-scale" htmlFor="post-image-scale">
                  <span>Image size <output>{Math.round(imageScale * 100)}%</output></span>
                  <input
                    id="post-image-scale"
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={imageScale}
                    onChange={(event) => setImageScale(Number(event.target.value))}
                  />
                </label>
                {imageFile.type === "image/gif" && (imageRotation !== 0 || imageScale !== 1) && (
                  <p className="kitty-image-editor-note">Editing an animated GIF saves it as a still PNG.</p>
                )}
              </div>
            )}
          </div>
          <div className="kitty-create-fields">
            <label htmlFor="post-title">Title<input id="post-title" type="text" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required /></label>
            <label htmlFor="post-description">Description<textarea id="post-description" value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={5000} /></label>
            <label htmlFor="post-image-url">Image URL <span>(optional; upload a photo to resize or rotate it)</span><input id="post-image-url" type="url" value={imageFile ? "" : imageUrl} onChange={(event) => { setImageUrl(event.target.value); setImageFile(null); setImageFileName(""); setImageRotation(0); setImageScale(1); if (imageInputRef.current) imageInputRef.current.value = ""; }} placeholder="https://example.com/your-photo.jpg" /></label>
            <div className="kitty-upload-row">
              <input ref={imageInputRef} id="post-image-file" className="kitty-file-input" type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleImageUpload} />
              <label className="kitty-upload-button" htmlFor="post-image-file"><ImagePlus size={16} /> Upload from device</label>
              <span className="kitty-upload-name">{imageFileName || "JPG, PNG, GIF, or WebP · max 2 MB"}</span>
            </div>
            <label htmlFor="post-board">Save to a board
              <select id="post-board" value={boardId} onChange={(event) => setBoardId(event.target.value)}>
                <option value="">Choose later</option>
                {boards.map((board) => <option value={board.id} key={board.id}>{board.name}</option>)}
              </select>
            </label>
            {boards.length === 0 && <button className="kitty-inline-link" type="button" onClick={() => setActiveType("board")}>Create a board first</button>}
            <button className="kitty-primary-button" type="submit" disabled={isSubmitting || isPreparingImage}>
              {isSubmitting ? "Creating…" : isPreparingImage ? "Preparing photo…" : "Create post"}
            </button>
          </div>
        </form>
      ) : (
        <form className="kitty-create-form kitty-board-form" onSubmit={handleBoardSubmit}>
          <div className="kitty-create-preview kitty-board-preview"><LayoutGrid size={38} /><span>Collect what makes you smile</span></div>
          <div className="kitty-create-fields">
            <label htmlFor="board-name">Board name<input id="board-name" value={boardName} onChange={(event) => setBoardName(event.target.value)} maxLength={60} required placeholder="Give your board a name" /></label>
            <label htmlFor="board-description">Description <span>(optional)</span><textarea id="board-description" value={boardDescription} onChange={(event) => setBoardDescription(event.target.value)} maxLength={180} rows={4} placeholder="What are you collecting?" /></label>
            <button className="kitty-primary-button" type="submit">Create board</button>
          </div>
        </form>
      )}
    </section>
  );
};

export default Create;
