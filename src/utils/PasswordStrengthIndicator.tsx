import { useState, useEffect } from 'react';

const PasswordStrengthIndicator = ({ password }) => {
  const [strength, setStrength] = useState({
    score: 0,
    label: 'Too Weak',
    color: 'bg-red-500'
  });

  useEffect(() => {
    if (!password) {
      setStrength({ score: 0, label: 'Too Weak', color: 'bg-red-500' });
      return;
    }

    let score = 0;
    
    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Complexity checks
    if (/[A-Z]/.test(password)) score += 1; // Has uppercase
    if (/[a-z]/.test(password)) score += 1; // Has lowercase
    if (/[0-9]/.test(password)) score += 1; // Has number
    if (/[^A-Za-z0-9]/.test(password)) score += 1; // Has special char
    
    // Determine strength based on score
    let label, color;
    if (score <= 2) {
      label = 'Too Weak';
      color = 'bg-red-500';
    } else if (score <= 4) {
      label = 'Medium';
      color = 'bg-yellow-500';
    } else if (score <= 5) {
      label = 'Strong';
      color = 'bg-green-500';
    } else {
      label = 'Very Strong';
      color = 'bg-green-700';
    }
    
    setStrength({ score, label, color });
  }, [password]);

  return (
    <div className="mt-1 mb-4">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-gray-200 rounded-full">
          <div 
            className={`h-full rounded-full ${strength.color}`} 
            style={{ width: `${Math.min(100, (strength.score / 6) * 100)}%` }}
          ></div>
        </div>
        <span className={`text-sm font-medium ${
          strength.label === 'Too Weak' ? 'text-red-500' : 
          strength.label === 'Medium' ? 'text-yellow-500' : 
          'text-green-500'
        }`}>
          {strength.label}
        </span>
      </div>
      <div className="text-xs text-gray-500 mt-1">
        Password should:
        <ul className="list-disc pl-5 pt-1">
          <li className={password.length >= 8 ? "text-green-500" : ""}>Be at least 8 characters long</li>
          <li className={/[A-Z]/.test(password) ? "text-green-500" : ""}>Include uppercase letters</li>
          <li className={/[a-z]/.test(password) ? "text-green-500" : ""}>Include lowercase letters</li>
          <li className={/[0-9]/.test(password) ? "text-green-500" : ""}>Include numbers</li>
          <li className={/[^A-Za-z0-9]/.test(password) ? "text-green-500" : ""}>Include special characters</li>
        </ul>
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;