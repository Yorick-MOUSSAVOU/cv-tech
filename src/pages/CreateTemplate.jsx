import React, { useEffect, useState } from 'react';
import { FaTrash, FaUpload } from 'react-icons/fa';
import { PuffLoader } from 'react-spinners';
import { toast } from 'react-toastify';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase.config';
import { adminIds, initialTags } from '../utils/helpers';
import { serverTimestamp, setDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase.config';
import useTemplates from '../hooks/useTemplates';
import useUser from '../hooks/useUser';
import { useNavigate } from 'react-router-dom';

const CreateTemplate = () => {
    const [formData, setFormData] = useState({
        title: "",
        imageURL: null,
    });

    const [imageAsset, setImageAsset] = useState({
        isImageLoading: false,
        uri: null,
        progress: 0,
    });

    const [selectedTags, setSelectedTags] = useState([]);

    const { data: templates, isError: templatesIsError, isLoading: templatesIsLoading, refetch: templatesRefetch } = useTemplates();

    const {data : user, isLoading } = useUser()

    const navigate = useNavigate()

    // Handling the input field change
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
    };

    // Handle the image file changes
    const handleFileSelect = async (e) => {
        setImageAsset((prevAsset) => ({ ...prevAsset, isImageLoading: true }));
        const file = e.target.files[0];

        if (file && isAllowed(file)) {
            const storageRef = ref(storage, `Templates/${Date.now()}-${file.name}`);
            const uploadTask = uploadBytesResumable(storageRef, file);

            uploadTask.on('state_changed',
                (snapshot) => {
                    setImageAsset((prevAsset) => ({ ...prevAsset, progress: (snapshot.bytesTransferred / snapshot.totalBytes) * 100 }));
                },
                (error) => {
                    if (error.message.includes("storage/unauthorized")) {
                        toast.error(`Error : Authorization Revoked`);
                    } else {
                        toast.error(`Error : ${error.message}`);
                    }
                },
                () => {
                    getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                        setImageAsset((prevAsset) => ({ ...prevAsset, uri: downloadURL }));
                    });

                    toast.success("Image uploaded");
                    setInterval(() => {
                        setImageAsset((prevAsset) => ({ ...prevAsset, isImageLoading: false }));
                    }, 2000);
                }
            );
        } else {
            toast.info("Invalid File Format");
        }
    };

    // Action to delete an image from the cloud
    const deleteAnImageObject = async () => {
        const deleteRef = ref(storage, imageAsset.uri);
        deleteObject(deleteRef).then(() => {
            toast.success("Image removed");
            setImageAsset((prevAsset) => ({ ...prevAsset, progress: 0, uri: null }));
        });
    };

    const isAllowed = (file) => {
        const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
        return allowedTypes.includes(file.type);
    };

    const handleSelectTags = (tag) => {
        // Check if the tag is selected or not 
        if (selectedTags.includes(tag)) {
            // If selected then remove it
            setSelectedTags((prevTags) => prevTags.filter((selected) => selected !== tag));
        } else {
            setSelectedTags((prevTags) => [...prevTags, tag]);
        }
    };

    const pushToCloud = async () => {
        const timestamp = serverTimestamp();
        const id = `${Date.now()}`;
        const _doc = {
            _id: id,
            title: formData.title,
            imageURL: imageAsset.uri,
            tags: selectedTags,
            name: templates && templates.length > 0
                ? `Templates${templates.length + 1}`
                : "templates1",
            timestamp: timestamp,
        };

        
            await setDoc(doc(db, "templates", id), _doc)
            .then(() => {
            setFormData((prevData) => ({ ...prevData, title: "", imageURL: "" }));
            setImageAsset((prevAsset) => ({ ...prevAsset, uri: null }));
            setSelectedTags([]);
            templatesRefetch();
            toast.success("Data pushed to the cloud");
        }) 
        .catch ((error) => {
            toast.error(`Error : ${error.message}`);
        });
    };

// function to remove the data from the cloud     
    const removeTemplate = async(template) => {
        const deleteRef = ref(storage, template?.imageURL)
        await deleteObject(deleteRef).then(async() => {
            await deleteDoc(doc(db, "templates", template?._id)).then(() => {
                toast.success("template deleted from the cloud")
                templatesRefetch()
            }).catch(err => {
                toast.error(`Error : ${err.message}`);
            });
        });
    };

    useEffect(() => {
        if(!isLoading && !adminIds.includes(user?.uid)){
            navigate("/", {replace: true});
        }
    }, [user, isLoading, navigate]);

    return (
        <div className='w-full px-4 lg:px-10 2xl:px-32 py-4 grid grid-cols-1 lg:grid-cols-12'>
            {/* Left container */}
            <div className='col-span-12 lg:col-span-4 2xl:col-span-3 w-full flex-1 flex items-center justify-start flex-col gap-4 px-2'>
                <div className='w-full'>
                    <p className='text-lg text-txtPrimary'>Create a new Template</p>
                </div>

                {/* Template ID section */}
                <div className='w-full flex items-center justify-end'>
                    <p className='text-base text-txtLight uppercase font-semibold'>TempId : </p>
                    <p className='text-sm text-txtDark capitalize font-semibold'>
                        {templates && templates.length > 0
                            ? `Templates${templates.length + 1}`
                            : "templates1"}
                    </p>
                </div>

                {/* Template title section */}
                <input
                    className='w-full px-4 py-3 rounded-md bg-transparent border border-gray-300 text-lg text-txtPrimary focus:text-textDark focus:shadow-md outline-none'
                    type='text'
                    name='title'
                    placeholder='Template Title'
                    value={formData.title}
                    onChange={handleInputChange}
                />

                {/* File uploader section */}
                <div className='w-full bg-gray-100 backdrop-blur-md h-[420px] lg:h-[620px] 2xl:h-[740px] rounded-md border-2 border-dotted border-gray-300 cursor-pointer flex items-center justify-center'>
                    {imageAsset.isImageLoading ? (
                        <div className='flex flex-col items-center justify-center gap-4'>
                            <PuffLoader color='#498FCD' size={40} />
                            <p>{imageAsset.progress.toFixed(2)}% </p>
                        </div>
                    ) : (
                        <>
                            {!imageAsset?.uri ? (
                                <>
                                    <label className="w-full cursor-pointer h-full">
                                        <div className='flex flex-col items-center justify-center h-full w-full'>
                                            <div className='flex items-center justify-center cursor-pointer flex-col gap-4'>
                                                <FaUpload className='text-2xl' />
                                                <p className='text-lg text-txtLight'>Click to upload</p>
                                            </div>
                                        </div>
                                        <input
                                            type='file'
                                            className='w-0 h-0'
                                            accept='.jpeg, .jpg, .png'
                                            onChange={handleFileSelect}
                                        />
                                    </label>
                                </>
                            ) : (
                                <>
                                    <div className='relative w-full h-full overflow-hidden rounded-md'>
                                        <img src={imageAsset?.uri} className='w-full h-full object-cover' loading='lazy' alt='' />

                                        {/* Delete action */}
                                        <div className='absolute top-4 right-4 w-8 h-8 rounded-md flex items-center justify-center bg-red-500 cursor-pointer' onClick={deleteAnImageObject}>
                                            <FaTrash className='text-sm text-white' />
                                        </div>
                                    </div>
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* Tags */}
                <div className='w-full flex items-center flex-wrap gap-2'>
                    {initialTags.map((tag, i) => (
                        <div key={i} className={`border bg-gray-300 px-2 py-1 rounded-md cursor-pointer ${selectedTags.includes(tag) ? "bg-blue-900 text-white" : ""}`} onClick={() => handleSelectTags(tag)}>
                            <p className='text-xs'>{tag}</p>
                        </div>
                    ))}
                </div>

                {/* Button action */}
                <button
                    type='button'
                    className='w-full bg-blue-700 text-white rounded-md py-3'
                    onClick={pushToCloud}
                >
                    Save
                </button>
            </div>

            {/* Right container */}
            <div className='col-span-12 lg:col-span-8 2xl:col-span-9 px-2 w-full flex-1 py-4'>
                {templatesIsLoading ? (
                    <div className='w-full h-full flex items-center justify-center'>
                        <PuffLoader color='#498FCD' size={40} />
                    </div>
                ) : (
                    <React.Fragment>
                        {templates && templates.length > 0 ? (
                            <React.Fragment>
                                <div className='w-full h-full grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-4 gap-4'>
                                {templates?.map((template) => (
                                    <div 
                                        key={template._id} 
                                        className='w-full h-[500px] rounded-md  overflow-hidden relative'>
                                        <img src={template?.imageURL} alt="" className='w-full h-full object-cover'
                                        />

                                        {/* Delete action */}
                                        <div className='absolute top-4 right-4 w-8 h-8 rounded-md flex items-center justify-center bg-red-500 cursor-pointer' onClick={() => removeTemplate(template)}
                                        >
                                            <FaTrash className='text-sm text-white' />
                                        </div>
                                    </div>
                                ))}
                                </div>
                            </React.Fragment> 
                        ) : ( 
                            <React.Fragment>
                                <div className='w-full h-full flex flex-col gap-6 items-center justify-center'>
                                    <PuffLoader color='#498FCD' size={40} />
                                    <p className='text-xl tracking-wider capitalize text-txtPrimary'>
                                        No data
                                    </p>
                                </div>
                            </React.Fragment>
                        )}
                    </React.Fragment>
                )}
            </div>
        </div>
    );
};

export default CreateTemplate;
