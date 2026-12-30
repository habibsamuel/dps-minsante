import { RegisterForm } from '@/components/auth/RegisterForm';
import { Master } from '@/components/layout';

export default function RegisterScreen() {
  return (
    <Master title="Inscription">
      <RegisterForm />
    </Master>
  );
}