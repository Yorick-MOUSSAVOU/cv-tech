import React from 'react';
import { FaChevronRight } from 'react-icons/fa';
import { GoogleAuthProvider, GithubAuthProvider, signInWithRedirect } from 'firebase/auth'; // Correction de l'importation

import { auth } from '../config/firebase.config';

const AuthButtonWithProvider = ({ Icon, label, provider }) => {
    const googleAuthProvider = new GoogleAuthProvider();
    const githubAuthProvider = new GithubAuthProvider(); // Correction de la déclaration

    const handleClick = async () => {
        switch (provider) {
            case "GoogleAuthProvider":
                await signInWithRedirect(auth, googleAuthProvider)
                    .then((result) => {
                        console.log(result);
                    })
                    .catch((err) => {
                        console.log(`Error: ${err.message}`);
                    });
                break;

            case "GithubAuthProvider":
                await signInWithRedirect(auth, githubAuthProvider) // Correction de la référence à la variable
                    .then((result) => {
                        console.log(result);
                    })
                    .catch((err) => {
                        console.log(`Error: ${err.message}`);
                    });
                break;

            default:
                await signInWithRedirect(auth, googleAuthProvider)
                    .then((result) => {
                        console.log(result);
                    })
                    .catch((err) => {
                        console.log(`Error: ${err.message}`);
                    });
                break;
        }
    }

    return (
        <div onClick={handleClick} className='w-full px-4 py-3 rounded-md border-2 border-blue-700 flex items-center justify-between cursor-pointer group transition duration-1000 ease-in-out hover:bg-blue-700 active:scale-95 hover:shadow-md'>
            <Icon className="text-txtPrimary text-xl group-hover:text-white" />
            <p className='text-txtPrimary text-xl group-hover:text-white'>{label}</p>
            <FaChevronRight className='text-txtPrimary text-base group-hover:text-white' />
        </div>
    );
};

export default AuthButtonWithProvider;
