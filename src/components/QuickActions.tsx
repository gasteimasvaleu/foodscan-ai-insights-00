import { useAuth } from '@/hooks/useAuth';
import { useNativePlatform } from '@/hooks/useNativePlatform';
import { Camera, Activity, MessageCircle, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { FREEMIUM_ENABLED } from '@/config/freemium';

export const QuickActions = () => {
  const { user, subscriptionStatus } = useAuth();
  const { isNative, isIOS } = useNativePlatform();
  const navigate = useNavigate();

  if (!user) return null;

  const isGatedUser =
    FREEMIUM_ENABLED && isNative && isIOS && !subscriptionStatus.subscribed;

  const actions = [
    {
      icon: Camera,
      title: 'Escanear comida',
      path: '/foodscan',
      isPro: false,
      featureSlug: 'foodscan',
    },
    {
      icon: Activity,
      title: 'Registrar exercício',
      path: '/fit-tracker',
      isPro: true,
      featureSlug: 'fit-tracker',
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      path: '/whatsapp-settings',
      isPro: true,
      featureSlug: 'whatsapp-settings',
    },
  ];

  const handleClick = (action: typeof actions[number]) => {
    if (isGatedUser && action.isPro) {
      navigate(`/assinar?reason=feature_locked&feature=${action.featureSlug}`);
      return;
    }
    navigate(action.path);
  };

  return (
    <nav aria-label="Ações rápidas" className="grid grid-cols-3 gap-2.5">
      {actions.map((action, index) => {
        const showLock = isGatedUser && action.isPro;
        return (
          <button
            key={action.path}
            onClick={() => handleClick(action)}
            className="glass-panel relative flex min-w-0 flex-col items-start gap-2 rounded-3xl p-3 text-left transition-transform active:scale-95"
          >
            <span className={`flex size-9 items-center justify-center rounded-full ${index === 1 ? 'bg-volt/15 text-volt' : 'bg-primary/20 text-[#FF7DBE]'}`}>
              <action.icon className="size-[18px]" />
            </span>
            <span className="w-full text-xs font-medium leading-4 text-foreground">{action.title}</span>
            {showLock && (
              <span className="absolute right-2.5 top-2.5 flex size-5 items-center justify-center rounded-full bg-primary text-white">
                <Lock className="size-2.5" strokeWidth={3} />
                <span className="sr-only">Pro</span>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
