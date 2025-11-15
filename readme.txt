# DK Quiz - Employee Assessment Application

## Project Title
Quiz Application for Companies (DK Quiz)

## Project Concept
The DK Quiz application is a web-based platform designed to help companies conduct quizzes and assessments for their employees.  
It provides an interactive interface for users to attempt quizzes, receive instant results, and track their performance.  
This project focuses on the frontend implementation, built with modern web technologies, while maintaining scalability for future backend integration.

---

## Features Implemented (Frontend Version)

### User Interface
- Responsive and clean UI built using HTML, CSS, and JavaScript.
- Consistent design with cards, modals, and a footer across all pages.
- User-friendly layout for smooth quiz navigation.

### Quiz Functionality
- Dynamic display of questions and multiple-choice options.
- Timer for each quiz to track user performance.
- Interactive progress tracker (shows current question number).
- Immediate result calculation and display after quiz completion.
- Score summary and feedback section at the end.

### Data Handling
- Quiz data (questions, options, and answers) fetched from a MockAPI endpoint.
- User scores and feedback temporarily stored and displayed in the results page.

### Pages
- `index.html` — Home page and quiz overview.
- `quiz-runner.html` — Quiz attempt page.
- `results.html` — Displays user’s performance.
- `feedback.html` — For collecting user opinions.
- Common footer included on all pages.

---

## Future Improvements (Backend Integration)

1. User Authentication  
   - Login and signup system for employees and administrators.  
   - Role-based access (Admin can create/manage quizzes; users can attempt quizzes).

2. Database Integration  
   - Replace MockAPI with a real backend using Node.js, Express.js, and MongoDB.  
   - Store quiz questions, answers, and user responses permanently.

3. Admin Dashboard  
   - Create a dashboard for admins to:  
     - Add, edit, or delete quiz questions.  
     - View analytics of employee performance.

4. Result Analytics  
   - Generate detailed reports and charts showing quiz statistics.  
   - Implement leaderboard and ranking features.

5. Email Notifications  
   - Send quiz completion and performance reports via email.

---

## Tech Stack
- Frontend: HTML, CSS, JavaScript  
- Mock API: MockAPI.io (for quiz data and feedback)  
- Version Control: GitHub  


