import React from 'react';
import { Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import ActionButton from './ActionButton';

const UserActions = ({ 
  user, 
  onEdit, 
  onDelete, 
  onToggleActive,
  showEdit = true,
  showDelete = true,
  showToggle = true
}) => {
  const canEdit = user.status !== 'active' && showEdit;
  const canDelete = !user.isVerified && showDelete;
  const canToggle = showToggle;

  return (
    <div className="flex items-center gap-2">
      {canEdit && (
        <ActionButton
          icon={Edit}
          onClick={() => onEdit(user)}
          className="p-1 hover:bg-blue-100 rounded-full group"
          tooltipContent={
            <div className="text-center">
              <div className="font-medium mb-1">Éditer l'utilisateur</div>
              <div className="text-xs text-gray-300">Modifier les informations de {user.first_name}</div>
            </div>
          }
        />
      )}
      
      {canDelete && (
        <ActionButton
          icon={Trash2}
          onClick={() => onDelete(user)}
          className="p-1 hover:bg-red-100 rounded-full group"
          tooltipContent={
            <div className="text-center">
              <div className="font-medium mb-1 text-red-400">Supprimer l'utilisateur</div>
              <div className="text-xs text-gray-300">Cette action est irréversible</div>
            </div>
          }
        />
      )}
      
      {canToggle && (
        <ActionButton
          icon={user.status === 'active' ? XCircle : CheckCircle}
          onClick={() => onToggleActive(user)}
          className={`p-1 rounded-full group ${
            user.status === 'active' ? 'hover:bg-orange-100' : 'hover:bg-green-100'
          }`}
          tooltipContent={
            <div className="text-center">
              <div className="font-medium mb-1">
                {user.status === 'active' ? 'Désactiver' : 'Activer'} l'utilisateur
              </div>
              <div className="text-xs text-gray-300">
                {user.status === 'active' 
                  ? `${user.first_name} ne pourra plus se connecter` 
                  : `${user.first_name} pourra se connecter à nouveau`
                }
              </div>
            </div>
          }
        />
      )}
    </div>
  );
};

export default UserActions;
