import type { Lang } from "./i18n";

export interface Template {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

const L = (lang: Lang) => (pt: string, en: string) => (lang === "pt" ? pt : en);

export const TEMPLATES: Template[] = [
  {
    id: "hello",
    name: { pt: "Olá, mundo", en: "Hello, world" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

int main(void) {
    printf("${l("Olá, mundo!", "Hello, world!")}\\n");
    return 0;
}
`;
    },
  },
  {
    id: "io",
    name: { pt: "Entrada e saída", en: "Input and output" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

int main(void) {
    int idade;
    char nome[50];

    printf("${l("Qual é o seu nome? ", "What is your name? ")}");
    scanf("%49s", nome);

    printf("${l("Quantos anos você tem? ", "How old are you? ")}");
    scanf("%d", &idade); // ${l("repare no & antes da variável", "note the & before the variable")}

    printf("${l("Olá, %s! Em 10 anos você terá %d anos.", "Hi, %s! In 10 years you will be %d.")}\\n", nome, idade + 10);
    return 0;
}
`;
    },
  },
  {
    id: "if",
    name: { pt: "Condicionais (if/else)", en: "Conditionals (if/else)" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

int main(void) {
    int nota;
    printf("${l("Digite a nota (0 a 10): ", "Enter the grade (0 to 10): ")}");
    scanf("%d", &nota);

    if (nota >= 7) {
        printf("${l("Aprovado!", "Passed!")}\\n");
    } else if (nota >= 5) {
        printf("${l("Recuperação.", "Retake.")}\\n");
    } else {
        printf("${l("Reprovado.", "Failed.")}\\n");
    }
    return 0;
}
`;
    },
  },
  {
    id: "loops",
    name: { pt: "Laços (for/while)", en: "Loops (for/while)" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

int main(void) {
    // for: ${l("quando você sabe quantas vezes repetir", "when you know how many times to repeat")}
    for (int i = 1; i <= 5; i++) {
        printf("for: %d\\n", i);
    }

    // while: ${l("repete enquanto a condição for verdadeira", "repeats while the condition is true")}
    int n = 3;
    while (n > 0) {
        printf("while: %d\\n", n);
        n--;
    }
    return 0;
}
`;
    },
  },
  {
    id: "arrays",
    name: { pt: "Vetores", en: "Arrays" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

int main(void) {
    int v[5] = {4, 8, 15, 16, 23};
    int soma = 0;

    for (int i = 0; i < 5; i++) {
        soma += v[i]; // ${l("índices vão de 0 a 4", "indexes go from 0 to 4")}
    }
    printf("${l("Soma = %d, média = %.2f", "Sum = %d, average = %.2f")}\\n", soma, soma / 5.0);
    return 0;
}
`;
    },
  },
  {
    id: "functions",
    name: { pt: "Funções", en: "Functions" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

// ${l("uma função recebe valores e devolve um resultado", "a function takes values and returns a result")}
int quadrado(int x) {
    return x * x;
}

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d ${l("ao quadrado", "squared")} = %d\\n", i, quadrado(i));
    }
    return 0;
}
`;
    },
  },
  {
    id: "strings",
    name: { pt: "Strings", en: "Strings" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>
#include <string.h>

int main(void) {
    char palavra[20] = "buture";
    printf("${l("Tamanho", "Length")}: %zu\\n", strlen(palavra));

    char copia[20];
    strcpy(copia, palavra); // ${l("copiar texto exige strcpy", "copying text needs strcpy")}
    strcat(copia, "studio");
    printf("%s\\n", copia);

    if (strcmp(palavra, "buture") == 0) {
        printf("${l("São iguais", "They are equal")}\\n");
    }
    return 0;
}
`;
    },
  },
  {
    id: "structs",
    name: { pt: "Structs", en: "Structs" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

struct Agente {
    char codinome[20];
    int nivel;
};

int main(void) {
    struct Agente a = {"ghost", 7};
    struct Agente *p = &a;

    printf("${l("Agente", "Agent")} %s, ${l("nível", "level")} %d\\n", a.codinome, a.nivel);
    p->nivel++; // ${l("-> acessa campo através de ponteiro", "-> reaches a field through a pointer")}
    printf("${l("Novo nível", "New level")}: %d\\n", a.nivel);
    return 0;
}
`;
    },
  },
  {
    id: "pointers",
    name: { pt: "Ponteiros", en: "Pointers" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>

void dobra(int *x) {
    *x = *x * 2; // ${l("altera a variável original", "changes the original variable")}
}

int main(void) {
    int n = 21;
    int *p = &n; // ${l("p guarda o endereço de n", "p holds the address of n")}

    printf("n = %d, *p = %d\\n", n, *p);
    dobra(&n);
    printf("${l("depois de dobrar", "after doubling")}: n = %d\\n", n);
    return 0;
}
`;
    },
  },
  {
    id: "malloc",
    name: { pt: "Memória dinâmica", en: "Dynamic memory" },
    code: (lang) => {
      const l = L(lang);
      return `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 5;
    int *v = malloc(n * sizeof(int));
    if (v == NULL) {
        printf("${l("sem memória", "out of memory")}\\n");
        return 1;
    }
    for (int i = 0; i < n; i++) {
        v[i] = i * i;
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", v[i]);
    }
    printf("\\n");
    free(v); // ${l("sempre libere o que alocou", "always free what you allocate")}
    return 0;
}
`;
    },
  },
];
