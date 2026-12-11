const J = b => `public class Main {\n    public static void main(String[] args) {\n        ${b}\n    }\n}`;
const C = (b, inc = '') => `#include <stdio.h>${inc}\n\nint main() {\n    ${b}\n    return 0;\n}`;
const CPP = (b, inc = '') => `#include <iostream>${inc}\nusing namespace std;\n\nint main() {\n    ${b}\n    return 0;\n}`;

const EXAMPLES = {
  java: {
    'Hello World': J('System.out.println("Hello, World!");'),
    'Prime Number': J('int n = 29; boolean p = n > 1;\n        for (int i = 2; i * i <= n; i++) if (n % i == 0) p = false;\n        System.out.println(p ? "Prime" : "Not prime");'),
    'Fibonacci Series': J('int a = 0, b = 1;\n        for (int i = 0; i < 10; i++) { System.out.print(a + " "); int t = a + b; a = b; b = t; }'),
    'Factorial': J('long f = 1;\n        for (int i = 2; i <= 10; i++) f *= i;\n        System.out.println(f);')
  },
  python: {
    'Hello World': 'print("Hello, World!")',
    'Prime Number': 'n = 29\nprint(n > 1 and all(n % i for i in range(2, int(n**0.5) + 1)))',
    'Fibonacci Series': 'a, b = 0, 1\nfor _ in range(10):\n    print(a, end=" ")\n    a, b = b, a + b',
    'Factorial': 'import math\nprint(math.factorial(10))'
  },
  c: {
    'Hello World': C('printf("Hello, World!\\n");'),
    'Prime Number': C('int n = 29, p = n > 1;\n    for (int i = 2; i * i <= n; i++) if (n % i == 0) p = 0;\n    puts(p ? "Prime" : "Not prime");'),
    'Fibonacci Series': C('int a = 0, b = 1;\n    for (int i = 0; i < 10; i++) { printf("%d ", a); int t = a + b; a = b; b = t; }')
  },
  cpp: {
    'Hello World': CPP('cout << "Hello, World!" << endl;'),
    'Sum of Two': CPP('int a = 5, b = 7;\n    cout << a + b << endl;')
  },
  javascript: {
    'Hello World': 'console.log("Hello, World!");',
    'Fibonacci': 'let a = 0, b = 1;\nfor (let i = 0; i < 10; i++) {\n  process.stdout.write(a + " ");\n  [a, b] = [b, a + b];\n}'
  }
};
