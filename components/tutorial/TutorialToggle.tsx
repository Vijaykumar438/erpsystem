'use client';

import { Switch } from 'antd';
import { BookOutlined } from '@ant-design/icons';
import { useTutorialStore } from '@/lib/store/tutorialStore';

export default function TutorialToggle() {
  const { isTutorialMode, toggleTutorialMode } = useTutorialStore();

  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-orange-50 transition-colors">
      <BookOutlined className="text-orange-600" />
      <span className="text-sm font-medium text-orange-700">Tutorial Mode</span>
      <Switch
        checked={isTutorialMode}
        onChange={toggleTutorialMode}
        size="small"
        checkedChildren="ON"
        unCheckedChildren="OFF"
        style={{
          backgroundColor: isTutorialMode ? '#f97316' : undefined,
        }}
      />
    </div>
  );
}

