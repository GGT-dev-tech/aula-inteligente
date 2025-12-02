import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ESSENCIAL PARA REDIRECIONAR

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('aluno');
  const navigate = useNavigate(); // AQUI ESTÁ A MÁGICA

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const url = isRegister 
      ? `${import.meta.env.VITE_API_URL}/auth/register` 
      : `${import.meta.env.VITE_API_URL}/auth/login`;

    const payload = isRegister 
      ? { email, password, full_name: email.split('@')[0] || 'Usuário', role } 
      : { email, password };

    try {
      const res = await axios.post(url, payload);

      // SÓ FAZ LOGIN SE NÃO FOR REGISTRO
      if (!isRegister) {
        const token = res.data.access_token;
        const userRole = res.data.role;

        // Salva o token e o papel
        localStorage.setItem('token', token);
        localStorage.setItem('role', userRole);

        // REDIRECIONA PARA A TELA CERTA!
        if (userRole === 'professor') {
          navigate('/professor');
        } else if (userRole === 'aluno') {
          navigate('/student');
        } else if (userRole === 'responsavel') {
          navigate('/responsavel');
        } else {
          navigate('/'); // fallback
        }
      } else {
        // Se for registro, avisa e volta pro login
        alert('Conta criada com sucesso! Agora faça login.');
        setIsRegister(false);
        setPassword('');
      }
    } catch (err: any) {
      const message = err.response?.data?.detail || 'Erro ao fazer login/registro';
      alert(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100">
      <form onSubmit={handleSubmit} className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-4xl font-bold text-center mb-8 text-indigo-700">
          {isRegister ? 'Criar Conta' : 'Bem-vindo de volta!'}
        </h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-4 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:border-indigo-500"
          required
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-4 border border-gray-300 rounded-lg mb-6 focus:outline-none focus:border-indigo-500"
          required
        />

        {isRegister && (
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-lg mb-6 focus:outline-none"
          >
            <option value="aluno">Sou Aluno</option>
            <option value="professor">Sou Professor</option>
            <option value="responsavel">Sou Responsável</option>
          </select>
        )}

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:from-indigo-700 hover:to-purple-700 transition shadow-lg"
        >
          {isRegister ? 'Criar Minha Conta' : 'Entrar na Plataforma'}
        </button>

        <p className="mt-6 text-center text-gray-600">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setPassword('');
            }}
            className="text-indigo-600 font-semibold hover:underline"
          >
            {isRegister ? 'Já tem conta? Faça login' : 'Não tem conta? Crie uma agora'}
          </button>
        </p>
      </form>
    </div>
  );
}