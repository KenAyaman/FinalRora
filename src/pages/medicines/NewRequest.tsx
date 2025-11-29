
import React from 'react';
import NewRequestForm from '@/components/medicines/NewRequestForm';

const NewRequest: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">New Medicine Request</h1>
      <NewRequestForm />
    </div>
  );
};

export default NewRequest;
