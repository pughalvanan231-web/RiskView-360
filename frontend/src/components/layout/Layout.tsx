import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { Role } from '../../types';

interface LayoutProps {
  children: ReactNode;
  currentRole: Role;
  onRoleChange: (role: Role) => void;
}

export default function Layout({ children, currentRole, onRoleChange }: LayoutProps) {
  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar currentRole={currentRole} />
      <div className="ml-64">
        <Header currentRole={currentRole} onRoleChange={onRoleChange} />
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
