import React, { useState } from 'react';
import {AnimatePresence, delay, easeInOut, motion} from 'framer-motion';
import { FadeInOutWithOpacity, scaleInOut } from '../animations';
import { saveToCollections } from "../api";


import  {BiFolderPlus, BiHeart, BiSolidFolderPlus, Bifolder} from 'react-icons/bi';
import useUser from '../hooks/useUser';

const TemplateDesignPin = ({data, index}) => {

      const {data : user, refetch : userRefetch} = useUser()

    const addToCollection = async(e) => {
      e.stopPropagation();
      await saveToCollections(user, data);
      userRefetch()
    };

    const addToFavorites = async() => {}

  return ( 
    <motion.div 
      key={data?._id}
      {...scaleInOut(index)}
    >
    <div className='w-full h-[500px] 2xl:h-[740px] rounded-md bg-gray-200 overflow-hidden relative'>
        <img 
            src={data?.imageURL} 
            className='w-full h-full object-cover' 
            alt="" 
        />


           
        <AnimatePresence>
            <motion.div {...FadeInOutWithOpacity} className='absolute inset-0 bg-[rgba(0,0,0,0.4)] flex flex-col items-center justify-start px-4 py-3 z-50 cursor-pointer'
            >
              <div className='flex flex-col items-end justify-start transition-all ease-in-out duration-700 w-full gap-8'>
                  <InnerBoxCard 
                  label={
                    user?.collection?.includes(data?._id)
                      ? "Ajouté à la collection"
                      : "Ajouter à la collection"
                  } 
                  Icon={
                    user?.collection?.includes(data?._id)
                      ?BiSolidFolderPlus
                      :BiFolderPlus
                  } 
                  onHandle={addToCollection}
                  />
                  <InnerBoxCard 
                  label={"Ajouter aux Favories"} 
                  Icon={BiHeart} 
                  onHandle={addToCollection}
                  />
              </div>
            </motion.div>
        </AnimatePresence>
    </div>
  </motion.div>
  );
};

const InnerBoxCard = ({label, Icon, onHandle}) => {
    const [ isHoverred, setIsHoverred] = useState(false)
  return(
  <div onClick={onHandle} 
  className='w-10 h-10 rounded-md bg-gray-200 flex items-center justify-center transition-all ease-in-out duration-700 hover:bg-green-400 hover:shadow-md relative'
  onMouseEnter={() => setIsHoverred(true)}
  onMouseLeave={() => setIsHoverred(false)}
  >
    <Icon className="text-txtPrimary text-base"/>
    <AnimatePresence>
        {isHoverred && (
          <motion.div 
          initial={{ opacity: 0, scale: 0.6, x: 50 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exitl={{ opacity: 0, scale: 0.6, x: 50 }} 
          className='px-3 py-2 rounded-md bg-green-400 absolute -left-44 after:w-2 after:h-2 after:bg-gray-200 after:absolute after:-right-1 after:top-[14px] after:rotate-45'>
              <p className='text-sm text-txtPrimary whitespace-nowrap'>{label}</p>
          </motion.div>
        )}
    </AnimatePresence>
  </div>
  )
}

export default TemplateDesignPin;
