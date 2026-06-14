# AI-HR-Killer (ATS CV Converter)
[Русский](#russian) | [English](#english)

---

<a name="russian"></a>
## Русский

**AI-HR-Killer (ATS CV Converter)** — это веб-приложение, созданное для адаптации вашего резюме под требования систем автоматического скрининга кандидатов (ATS — Applicant Tracking Systems). Программа анализирует ваше текущее резюме в формате PDF и описание вакансии, оптимизирует текст с помощью искусственного интеллекта Google Gemini (выделяет нужные ключевые слова, правильно расставляет акценты и приоритеты без искажения фактов) и генерирует новое структурированное резюме в формате PDF, готовое к успешному прохождению роботов-рекрутеров.

### Возможности
* 📄 **Загрузка PDF**: Быстрый парсинг текста из вашего старого резюме.
* 🎯 **Анализ вакансии**: Сравнение резюме с ключевыми требованиями работодателя.
* 🤖 **AI-Оптимизация**: Автоматическая переработка текста под стандарты ATS с помощью модели Google Gemini.
* 🖨️ **Генерация PDF**: Создание чистого, хорошо структурированного и легко читаемого ATS-системами PDF-файла.
* 🚀 **Удобный запуск**: Специальный скрипт для Windows, запускающий приложение в один клик.

### Системные требования
* **Node.js** (версия 18 или выше). Скачать можно с [nodejs.org](https://nodejs.org/).
* Операционная система Windows (для использования `run.bat`).

### Установка и настройка
1. Склонируйте репозиторий или скачайте архив с кодом.
2. В корневой папке проекта создайте файл `.env.local` (если его еще нет) и добавьте туда ваш API-ключ Gemini:
   ```env
   GEMINI_API_KEY=ваш_api_ключ_gemini
   ```
   *Вы можете бесплатно получить API-ключ в [Google AI Studio](https://aistudio.google.com/).*

### Запуск приложения
* **Для пользователей Windows**: Просто дважды кликните по файлу `run.bat` в папке проекта. Он автоматически запустит сервер и откроет приложение в вашем браузере по адресу `http://localhost:3000`.
* **Альтернативный запуск через консоль**:
   ```bash
   npm install
   npm run dev
   ```
   После этого откройте в браузере: `http://localhost:3000`.

---

<a name="english"></a>
## English

**AI-HR-Killer (ATS CV Converter)** is a web application designed to optimize your resume for Applicant Tracking Systems (ATS). The application parses your existing PDF resume and a target job description, uses Google Gemini AI to refine and re-align your experience to match the job requirements (highlighting key skills and priorities without embellishing your actual experience), and generates a clean, ATS-compliant PDF resume ready to pass automated screenings.

### Features
* 📄 **PDF Upload**: Instantly extracts text from your original PDF resume.
* 🎯 **Job Description Analysis**: Matches your experience against specific job requirements.
* 🤖 **AI-Powered Refinement**: Automatically tailors and rephrases your CV for ATS systems using Google Gemini.
* 🖨️ **PDF Generation**: Outputs a clean, well-structured, and ATS-friendly PDF document.
* 🚀 **Easy Run Script**: One-click startup script for Windows users.

### Requirements
* **Node.js** (v18 or higher) installed. Download at [nodejs.org](https://nodejs.org/).
* Windows OS (to use the `run.bat` shortcut).

### Setup & Installation
1. Clone the repository or download the source code.
2. In the root directory, create a `.env.local` file (if not present) and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ```
   *You can get a free API key at [Google AI Studio](https://aistudio.google.com/).*

### Running the App
* **For Windows Users**: Double-click `run.bat` in the project root directory. It will start the dev server and open the application in your browser at `http://localhost:3000`.
* **Via Terminal**:
   ```bash
   npm install
   npm run dev
   ```
   Then open `http://localhost:3000` in your web browser.
