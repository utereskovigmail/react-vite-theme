// Це Enum як на C#
import { createContext, type FC, type ReactNode, useContext, useEffect, useState } from "react";

// Тип, що описує доступні теми
type Theme = 'light' | 'dark';

// Тип контексту, який містить поточну тему та функцію перемикання
type ThemeContextType = {
    theme: Theme; // Яка тема встановлена
    toggleTheme: () => void; // Перемикач теми (функція)
}

// Створюємо контекст для теми (спочатку без значення)
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Провайдер теми — обгортає весь застосунок і надає контекст теми
export const ThemeProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>('light'); // Поточна тема (за замовчуванням "light")
    const [isInitialized, setIsInitialized] = useState(false); // Прапорець, що вказує, чи ініціалізована тема

    useEffect(() => {
        // console.log("Перевірка теми і її встановлення")
        const savedTheme = localStorage.getItem('theme') as Theme | null; // Отримуємо тему з localStorage
        let initialTheme: Theme;

        if (savedTheme)
            initialTheme = savedTheme; // Якщо збережена тема існує — використовуємо її
        else {
            // Якщо ні — визначаємо за налаштуванням системи (prefers-color-scheme)
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            initialTheme = prefersDark ? "dark" : "light";
        }

        // Встановлюємо початкову тему та позначаємо, що ініціалізацію завершено
        setTheme(initialTheme);
        setIsInitialized(true);
    }, []);

    useEffect(() => {
        // Зберігаємо тему в localStorage і оновлюємо клас HTML, але лише після ініціалізації
        if (isInitialized) {
            localStorage.setItem('theme', theme);

            if (theme === "dark") {
                document.documentElement.classList.add("dark"); // Додаємо клас "dark" до <html>
            } else {
                document.documentElement.classList.remove("dark"); // Видаляємо клас "dark"
            }
        }
    }, [theme, isInitialized]);

    // Функція перемикання теми між "light" і "dark"
    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    }

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

// Повертає посилання на глобальний контекст теми
export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context)
        throw new Error("useTheme must be used within a ThemeProvider"); // Якщо контекст не знайдено
    return context;
}



