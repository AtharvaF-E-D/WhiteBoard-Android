export interface ResourceFile {
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: ResourceFile[];
}

export const RESOURCES_STRUCTURE: ResourceFile = {
  name: 'resources',
  path: '/resources',
  type: 'folder',
  children: [
    {
      name: 'CBSC',
      path: '/resources/CBSC',
      type: 'folder',
      children: [
        {
          name: 'class-1',
          path: '/resources/CBSC/class-1',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/CBSC/class-1/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-1/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-1/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/CBSC/class-1/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-1/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-1/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/CBSC/class-1/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-1/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-1/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-2',
          path: '/resources/CBSC/class-2',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/CBSC/class-2/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-2/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-2/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/CBSC/class-2/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-2/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-2/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/CBSC/class-2/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-2/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-2/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-3',
          path: '/resources/CBSC/class-3',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/CBSC/class-3/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-3/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-3/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/CBSC/class-3/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-3/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-3/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/CBSC/class-3/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/CBSC/class-3/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/CBSC/class-3/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      name: 'ICSE',
      path: '/resources/ICSE',
      type: 'folder',
      children: [
        {
          name: 'class-1',
          path: '/resources/ICSE/class-1',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/ICSE/class-1/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-1/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-1/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/ICSE/class-1/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-1/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-1/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/ICSE/class-1/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-1/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-1/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-2',
          path: '/resources/ICSE/class-2',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/ICSE/class-2/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-2/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-2/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/ICSE/class-2/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-2/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-2/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/ICSE/class-2/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-2/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-2/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-3',
          path: '/resources/ICSE/class-3',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/ICSE/class-3/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-3/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-3/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/ICSE/class-3/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-3/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-3/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/ICSE/class-3/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/ICSE/class-3/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/ICSE/class-3/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      name: 'state_board',
      path: '/resources/state_board',
      type: 'folder',
      children: [
        {
          name: 'class-1',
          path: '/resources/state_board/class-1',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/state_board/class-1/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-1/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-1/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/state_board/class-1/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-1/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-1/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/state_board/class-1/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-1/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-1/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-2',
          path: '/resources/state_board/class-2',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/state_board/class-2/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-2/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-2/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/state_board/class-2/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-2/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-2/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/state_board/class-2/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-2/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-2/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        },
        {
          name: 'class-3',
          path: '/resources/state_board/class-3',
          type: 'folder',
          children: [
            {
              name: 'english',
              path: '/resources/state_board/class-3/english',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-3/english/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-3/english/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'hindi',
              path: '/resources/state_board/class-3/hindi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-3/hindi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-3/hindi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            },
            {
              name: 'marathi',
              path: '/resources/state_board/class-3/marathi',
              type: 'folder',
              children: [
                {
                  name: 'Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  path: '/resources/state_board/class-3/marathi/Semrush-Site_Audit__Issues-ioweb3_io-20th_Jun_2025.pdf',
                  type: 'file'
                },
                {
                  name: 'Vrushali+Gaikwad_Resume.pdf',
                  path: '/resources/state_board/class-3/marathi/Vrushali+Gaikwad_Resume.pdf',
                  type: 'file'
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}; 