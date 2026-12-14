# Домашняя бухгалтерия
Это наш проект, который мы делаем на практических занятиях
## Требования
Angular CLI       : 22.2.1
Angular           : 22.2.1
Node.js           : 24.20.0
Package Manager   : npm 11.19.0
Operating System  : win32 x64
Type Script       : 7.0.2

## Архитектура
У нашего веб-приложения есть 4 страницы: Личный кабинет, Вход, Регистрация, ошибка 404.
Личный кабинет разделен на компоненты: block-account, block-category, block-history, block-planning, block-record.
Общие управляющие элементы вынесены в компоненты: button, main-input, main-textarea, radio-group, select.

# Требования от системного аналитика
## Правка учета доходов:
1)Перенести выбор типа в блоке записи наверх
2)При выборе типа пополнение показывать другой список в поле категория(в соответствии с типом)
3)Добавить блок с доходами по категориям, схожие с блоком траты по категориям
4)Добавить в блок планирования поле выбора типа(доходы, расходы), в зависимости от типа 
показывать поле лимит. Если выбраны расходы, то показывать, если выбраны доходы не показывать.

# Angular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
