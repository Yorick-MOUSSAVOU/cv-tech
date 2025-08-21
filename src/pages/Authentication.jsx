import React, { useEffect } from 'react';
import { Logo } from '../assets';
import { Footer } from '../containers';
import AuthButtonWithProvider from '../components/AuthButtonWithProvider';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import useUser from '../hooks/useUser';
import { useNavigate } from 'react-router-dom';

const Authentication = () => {
  const { data, isLoading } = useUser();
  const navigate = useNavigate();




  useEffect(() => {
    if (!isLoading && data) {
      navigate("/", { replace: true });
    }
  }, [isLoading, data, navigate]); // Ajout de navigate dans le tableau de dépendances

  return (
    <div className='auth-section bg-green-300'>
      {/* Top section */}
      <img src={Logo} className='w-12 rounded-lg h-auto object-contain' alt='logo-site' />

      {/* Main section */}
      <div className='w-full flex flex-1 flex-col items-center justify-center gap-6'>
        <h1 className='text-3xl font-bold lg:text-4xl text-green-700'>
          Welcome to Do It
        </h1>
        <p className='text-base font-bold text-yellow-500'>Express way to create resume</p>
        <h2 className='text-2xl text-blue-700 font-bold'>Authenticate</h2>
        <div className='w-full lg:w-96 rounded-md p-2 flex flex-col items-center justify-start gap-6'>
          <AuthButtonWithProvider Icon={FaGoogle}
            label={"Sign in with Google"}
            provider={"GoogleAuthProvider"}
          />
          <AuthButtonWithProvider Icon={FaGithub}
            label={"Sign in with Github"}
            provider={"GithubAuthProvider"}
          />
        </div>
      </div>

      {/* Footer section */}
      <Footer />
    </div>
  );
};

export default Authentication;
