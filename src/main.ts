import { mount } from 'svelte';
import '@fontsource/fraunces/600.css';
import '@fontsource/fraunces/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './styles/tokens.css';
import './styles/season-natal.css';
import './styles/season-paskah.css';
import './styles/app.css';
import App from './App.svelte';

export default mount(App, { target: document.getElementById('app')! });
