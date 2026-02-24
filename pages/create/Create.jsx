import React from 'react';
import { FaArrowUp } from 'react-icons/fa';

const Create = () => {
    return (
        <div className="create-pin-container">
            <div className="create-pin-header">
                <h2>Create</h2>
            </div>

            <div className="create-pin-content">
                {/* Image Upload Section */}
                <div className="upload-section">
                    <div className="drop-zone">
                        <div className="upload-icon-circle">
                            <FaArrowUp />
                        </div>
                        <p>Choose a file or drag and drop it here</p>
                        <span className="upload-hint">
                            We recommend using high quality .jpg files less than 20MB or .mp4 files less than 200MB.
                        </span>
                    </div>
                    <button className="url-button">Save from URL</button>
                </div>

                {/* Form Fields Section */}
                <div className="fields-section">
                    <div className="input-group">
                        <label>Title</label>
                        <input type="text" placeholder="Add a title" />
                    </div>

                    <div className="input-group">
                        <label>Description</label>
                        <textarea placeholder="Add a detailed description" rows="4"></textarea>
                    </div>

                    <div className="input-group">
                        <label>Link</label>
                        <input type="text" placeholder="Add a link" />
                    </div>

                    <div className="create">
                        <button>Create</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Create;
