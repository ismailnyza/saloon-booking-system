import { useNavigate } from 'react-router';
import { ArrowLeft, User, Bell, LogOut, ChevronRight, Shield, HelpCircle, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export function Settings() {
  const navigate = useNavigate();

  const settingsSections = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Edit Profile', action: () => {} },
        { icon: Bell, label: 'Notifications', action: () => {} },
      ],
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help Center', action: () => {} },
        { icon: MessageSquare, label: 'Contact Us', action: () => {} },
        { icon: Shield, label: 'Privacy Policy', action: () => {} },
      ],
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-background pb-20">
      <div className="px-6 pt-6 pb-4 bg-card border-b border-border">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/customer/home')}
            className="mr-4 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2>Settings</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Profile Card */}
        <div className="px-6 pt-6 pb-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-2xl p-6"
          >
            <div className="flex items-center">
              <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mr-4">
                <User className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-white mb-1">John Doe</h3>
                <p className="text-sm text-white/80">+94 77 123 4567</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <div key={section.title} className="px-6 pt-6 pb-3">
            <h3 className="text-sm mb-3">{section.title}</h3>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (sectionIndex * 0.1) + (itemIndex * 0.05) }}
                    onClick={item.action}
                    className={`w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors ${
                      itemIndex !== section.items.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center mr-3">
                        <Icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Logout */}
        <div className="px-6 pt-3 pb-6">
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center py-4 bg-destructive/10 text-destructive rounded-2xl hover:bg-destructive/20 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </motion.button>
        </div>

        {/* App Version */}
        <div className="text-center pb-6 text-sm text-muted-foreground">
          Version 1.0.0
        </div>
      </div>
    </div>
  );
}
