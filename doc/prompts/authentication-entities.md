есть хук useAuthentication, который возвращает

```js
  return {
    username, // строка с именем пользователя или null
    roles,    // массив ролей, доступных пользователю
    login,    // асинхронный коллбэк для аутентификации
    logout,   // асинхронный коллбэк для выхода
    hasRole,  // проверка, что пользователь имеет какую-то роль
    getPermissions, // функция, которая получает разрешения пользователя
  };
}
```

этот хук хранится по пути src/app/core/authentication/hook.ts

дополнительно. Текущее состояние аутентификации хранится в authenticationSlice, которое лежит в src/app/store/slices/authentication/authentication.ts

куда, по идеологии fsd нужно класть эти два файла?

# Про импорты

из файла с хуками тянутся типы и функции:

```ts
import { ActionNames, createTokens, TokensData } from './tokens';
import { TokenResponseException } from '@/@types/types';
import { jsonPost } from './request';
import { createPermissions } from './permissions';
```

оставить их в папке с хуками или вынести отдельно?
