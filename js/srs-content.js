/* ==========================================================================
   Southwestern Reformed Seminary (SRS) - Complete Migrated Content Module
   Source: https://srs.education/ (4 main categories, 22 submenu pages)
   ========================================================================== */

window.SRS_CONTENT = {
  categories: [
    {
      id: 'intro',
      labelKey: 'nav_about',
      defaultLabel: '학교 소개',
      defaultPage: 's1_1',
      pages: [
        { id: 's1_1', labelKey: 'sub_s1_1', label: '총장 환영 인사' },
        { id: 's1_2', labelKey: 'sub_s1_2', label: '신학적 특징' },
        { id: 's2_2', labelKey: 'sub_s2_2', label: '교수진' },
        { id: 's1_8', labelKey: 'sub_s1_8', label: '학위 인증' },
        { id: 's1_6', labelKey: 'sub_s1_6', label: '제휴 대학' },
        { id: 's1_7', labelKey: 'sub_s1_7', label: '학위과정 특징' },
        { id: 's1_3', labelKey: 'sub_s1_3', label: '수강 방법' },
        { id: 's1_5', labelKey: 'sub_s1_5', label: '등록 방법' },
        { id: 's1_4', labelKey: 'sub_s1_4', label: '입학·행정·사무처 문의' }
      ]
    },
    {
      id: 'graduate',
      labelKey: 'nav_academics',
      defaultLabel: '대학원 과정',
      defaultPage: 's2_1',
      pages: [
        { id: 's2_1', labelKey: 'sub_s2_1', label: '학과 안내' },
        { id: 's2_3', labelKey: 'sub_s2_3', label: '교과 과정' },
        { id: 's2_33', labelKey: 'sub_s2_33', label: '철학 박사 (Ph.D.)' },
        { id: 's2_31', labelKey: 'sub_s2_31', label: '신학 박사 (Th.D.)' },
        { id: 's2_39', labelKey: 'sub_s2_39', label: '선교학 박사 (D.ICS/D.Miss)' },
        { id: 's2_34', labelKey: 'sub_s2_34', label: '목회학 박사 (D.Min.)' },
        { id: 's2_35', labelKey: 'sub_s2_35', label: '목회학 석사 (M.Div.)' },
        { id: 's2_36', labelKey: 'sub_s2_36', label: '문학 석사 (M.A.)' }
      ]
    },
    {
      id: 'extension',
      labelKey: 'nav_extension',
      defaultLabel: '선교사연장교육과정',
      defaultPage: 's7_1',
      pages: [
        { id: 's7_1', labelKey: 'sub_s7_1', label: '과정 안내' },
        { id: 's7_2', labelKey: 'sub_s7_2', label: '선교학 문학석사' },
        { id: 's7_3', labelKey: 'sub_s7_3', label: '선교학 목회학석사' },
        { id: 's7_4', labelKey: 'sub_s7_4', label: '선교학 박사' }
      ]
    },
    {
      id: 'admissions',
      labelKey: 'nav_admissions',
      defaultLabel: '입학 안내',
      defaultPage: 's3_1',
      pages: [
        { id: 's3_1', labelKey: 'sub_s3_1', label: '신입생 모집요강' },
        { id: 's1_5', labelKey: 'sub_s1_5', label: '등록금 및 납부 방법' },
        { id: 's1_4', labelKey: 'sub_s1_4', label: '입학·행정·사무처 문의' }
      ]
    }
  ],

  pages: {
    /* =======================================================================
       1. 학교 소개 (사우스웨스턴 소개)
       ======================================================================= */
    s1_1: {
      category: 'intro',
      badge: 'PRESIDENT\'S WELCOME',
      title: '총장 환영 인사',
      subtitle: 'Southwestern Reformed Seminary · A Seminary for the 21st Century\'s Ministry and Missions',
      blocks: [
        {
          type: 'paragraphs',
          items: [
            '지금 우리는 급변하는 사회 속에서 살고 있습니다. 급변하는 사회는 미래에 대해서 영적으로 잘 대처 할 수 있는 지도자를 원합니다. 그 지도자는 혼동 속에 있는 사람들을 그리스도에게 이끌 것이며, 또한 교회와 선교에 있어서 방향을 제시할 것입니다. 그 지도자는 급변하는 사회에서 그리스도의 복음을 더욱 분명하게 드러낼 것입니다. 따라서 사우스웨스턴 리폼드 신학대학원은 이러한 목적으로 설립되었습니다.',
            '본 사우스웨스턴 리폼드 신학대학원은 21세기의 방식을 사용하여, 종교개혁자들의 신학원리를 추구합니다. 특히 원격 강의와 집중강의로 구성된 하이브리드 (Hybrid) 방식으로 선교사들에게 신학교육을 제공하고, 목회자들에게는 사역과 말씀의 깊이를 더할 수 있도록 지원합니다. 이러한 목적을 달성하기 위해서 사우스웨스턴 리폼드 신학대학원은 최고의 교수진을 갖추고 있습니다. 하나님의 구속의 역사 속에서 이 시대에 필요한 것이 무엇인가를 잘 알고 있는 교수진입니다. 본 신학대학원의 교수진은 사역의 현장에 가서 여러분을 도와드릴 것입니다. 따라서 사우스웨스턴 리폼드 신학대학원을 통해서 여러분의 사역에 큰 도전과 성취가 있기를 바랍니다.'
          ]
        },
        {
          type: 'signature',
          name: '김홍만 교수, Ph.D.',
          role: 'President, Southwestern Reformed Seminary'
        }
      ]
    },

    s1_2: {
      category: 'intro',
      badge: 'THEOLOGICAL FEATURES',
      title: 'Southwestern의 신학적 특징',
      subtitle: 'Place · Professors · Puritan · Practical',
      blocks: [
        {
          type: 'features',
          items: [
            {
              icon: 'fa-solid fa-earth-americas',
              tag: 'PLACE',
              title: '장소',
              text: '본 신학대학원은 온라인으로 강의를 진행합니다. 전 세계 목회자들과 선교사들이 시간과 장소에 구애받지 않고 공부할 수 있습니다. (선교사들의 집중 수업을 위해 교수진이 현지에 가서 강의하며, 현재 일본 동경과 멕시코 베라크루즈와 치아파스에 Teaching Site가 있으며, 한국 인천에 청교도 연구소가 개설되어 있습니다)'
            },
            {
              icon: 'fa-solid fa-user-graduate',
              tag: 'PROFESSORS',
              title: '교수진',
              text: '본 신학대학원의 교수진은 미국, 영국 및 한국의 명문 대학과 대학원을 졸업하여 학문에 탁월하며, 풍부한 현장 목회와 교수 경력이 있는 분들로 구성되었습니다.'
            },
            {
              icon: 'fa-solid fa-book-bible',
              tag: 'PURITAN',
              title: '청교도 개혁신학',
              text: '본 신학대학원은 청교도 개혁신학을 지향합니다. 본 신학대학원의 신학 석사과정의 청교도강해설교 전공은 그 어디에도 없는 SRS에만 있는 과정입니다.'
            },
            {
              icon: 'fa-solid fa-hands-holding-circle',
              tag: 'PRACTICAL',
              title: '교회와 선교',
              text: '본 신학대학원은 교회의 참된 부흥을 위한 신학을 추구하고, 목회와 선교 사역에 직접 적용할 수 있는 학문을 지향합니다.'
            }
          ]
        }
      ]
    },

    s2_2: {
      category: 'intro',
      badge: 'FACULTY',
      title: '교수진 소개',
      subtitle: '미국, 영국, 한국의 명문 대학·대학원을 졸업하고 풍부한 목회와 교수 경력을 갖춘 교수진',
      blocks: [
        {
          type: 'faculty',
          departments: [
            {
              name: '조직신학',
              members: [
                {
                  name: '김홍만 교수',
                  role: 'President',
                  credentials: [
                    '서경대학교 (B.A.)',
                    '총신대학 신학대학원 (M.Div.)',
                    'Alliance Theological Seminary (M.P.S.)',
                    'Reformed Theological Seminary (D.Miss., Ph.D.)'
                  ]
                },
                {
                  name: '주경식 교수',
                  role: '조직신학',
                  credentials: [
                    '총신대학교 (B.A.)',
                    '총신대학 신학대학원 (M.Div.)',
                    'Charles Sturt University (Th.M.)',
                    'North-West University (Ph.D.)'
                  ]
                }
              ]
            },
            {
              name: '역사신학',
              members: [
                {
                  name: '김용주 교수',
                  role: '역사신학',
                  credentials: [
                    '전남대학교 사범대학 (B.A.)',
                    '총신대학 신학대학원 (M.Div.)',
                    '독일 Humboldt-Universitat zu Berlin (Dr. theol.)'
                  ]
                },
                {
                  name: '유정모 객원교수',
                  role: 'Adjunct Professor',
                  credentials: [
                    '경희대학교 (B.A.)',
                    '침례신학대학 신학대학원 (M.Div.)',
                    'Calvin Theological Seminary (Th.M., Ph.D.)',
                    'The Southern Baptist Theological Seminary (Post-Doctor)'
                  ]
                }
              ]
            },
            {
              name: '구약신학',
              members: [
                {
                  name: '박영남 교수',
                  role: 'Provost',
                  credentials: [
                    '서울대학교 (B.A.)',
                    'Princeton Theological Seminary (M.Div.)',
                    'Houston Graduate School of Theology (D.Min.)'
                  ]
                }
              ]
            },
            {
              name: '신약신학',
              members: [
                {
                  name: '손기웅 교수',
                  role: '신약신학',
                  credentials: [
                    '부경대학교 (B.S.)',
                    '총신대학 신학대학원 (M.Div.)',
                    'London Bible College / Brunel University (M.A.)',
                    'London School of Theology / Brunel University (Ph.D.)'
                  ]
                },
                {
                  name: '조운일 교수',
                  role: '신약신학',
                  credentials: [
                    '서울대학교 (B.A.)',
                    '총신대학 신학대학원 (M.Div.)',
                    '서울대학교 대학원 (M.A., Ph.D.)'
                  ]
                },
                {
                  name: '엄상섭 교수',
                  role: '신약신학',
                  credentials: [
                    '서울대학교 (B.S.)',
                    '총신대학 신학대학원 (M.Div.)',
                    'Providence Theological Seminary (M.A.)',
                    'Trinity College & Bristol University (Ph.D.)'
                  ]
                }
              ]
            },
            {
              name: '실천신학',
              members: [
                {
                  name: '배효식 교수',
                  role: 'Honorary President',
                  credentials: [
                    '서울대학교 (B.A.)',
                    'Pepperdine University (M.A. in Education)',
                    'Azusa Pacific University (M.Div.)',
                    'Biola University (Ph.D. in Education)',
                    'Fuller Theological Seminary, Graduate School of Psychology (Ph.D.)'
                  ]
                },
                {
                  name: '신희광 교수',
                  role: '실천신학',
                  credentials: [
                    '경희대학교 (B.A.)',
                    'Southwestern Baptist Theological Seminary (M.Div.)',
                    'Southwestern Baptist Theological Seminary (Ph.D.)'
                  ]
                }
              ]
            },
            {
              name: '선교신학',
              members: [
                {
                  name: '방동섭 교수',
                  role: 'Dean of Graduate School',
                  credentials: [
                    '총신대학교 (B.A.)',
                    'Westminster Theological Seminary (M.Div.)',
                    'Calvin Theological Seminary (Th.M.)',
                    'Reformed Theological Seminary (D. Miss.)'
                  ]
                },
                {
                  name: '김진성 교수',
                  role: '선교신학',
                  credentials: [
                    '육군사관학교 (B.S.)',
                    'Westminster Theological Seminary (M.Div.)',
                    'Reformed Theological Seminary (Ph.D.)'
                  ]
                },
                {
                  name: '김홍덕 교수',
                  role: '선교신학',
                  credentials: [
                    '충남대학교 (M.S.)',
                    'Westminster Theological Seminary (M.A.R., M.Div.)',
                    'Reformed Theological Seminary (Th.M., Ph.D.)'
                  ]
                }
              ]
            }
          ]
        }
      ]
    },

    s1_8: {
      category: 'intro',
      badge: 'ACCREDITATION',
      title: '학위 인증',
      subtitle: 'INTERNATIONAL QAHE ASSOCIATION · ISO 17011:2017 Certified QA Agency in Education',
      blocks: [
        {
          type: 'callout',
          title: 'QAHE 공식 학위 인증 기관 (ACCREDITED)',
          text: 'Southwestern Reformed Seminary 는 전세계적으로 학위를 인증하는 the International Association for Quality Assurance in Pre-Tertiary and Higher Education (QAHE) 로부터 학위 인증을 받았습니다.'
        },
        {
          type: 'links',
          items: [
            {
              label: 'QAHE 공식 학교 프로필 확인하기',
              url: 'https://www.qahe.org.uk/institute/southwestern-reformed-theological-seminary/',
              icon: 'fa-solid fa-certificate'
            }
          ]
        }
      ]
    },

    s1_6: {
      category: 'intro',
      badge: 'AFFILIATED UNIVERSITIES',
      title: '제휴 대학',
      subtitle: '유럽과 미국의 유수 신학대학과 연계된 글로벌 네트워크',
      blocks: [
        {
          type: 'cards',
          items: [
            {
              badge: '영국 · 화란',
              title: 'Greenwich School of Theology & Theological University of Apeldoorn',
              text: 'Greenwich School of Theology (England) and the Theological University of Apeldoorn (Netherlands)'
            },
            {
              badge: '미국',
              title: 'St. Luke University',
              text: 'St. Luke University (California, U.S.A.)'
            }
          ]
        }
      ]
    },

    s1_7: {
      category: 'intro',
      badge: 'DEGREE FEATURES',
      title: '학위과정 특징',
      subtitle: '유럽·미국 대학과 연계된 플랫폼(Platform) 신학대학원',
      blocks: [
        {
          type: 'paragraphs',
          items: [
            'Southwestern Reformed Seminary 는 플랫폼 (platform) 대학원으로서 미국 캘리포니아주 로스앤젤레스시에 소재하고 있으며, 유럽과 미국의 대학과 연계하여 여러 레벨 (level)의 다양한 학위과정을 가지고 있습니다.',
            '따라서 본 대학원은 학생 개인의 학위 취득 목적과 목표 (사역에 실질적 도움, 교수사역, 선교사 학교사역, 연구사역 등등)에 따라서 그리고 외적환경 (경제적 요건과 지리적 요건)에 따라서 학생 본인에게 가장 적합한 학위 과정을 선택하여 공부할 수 있습니다.'
          ]
        }
      ]
    },

    s1_3: {
      category: 'intro',
      badge: 'STUDY FORMAT',
      title: '수강 방법 및 졸업 요건',
      subtitle: '학위를 위한 과정별 이수 방식과 졸업요건',
      blocks: [
        {
          type: 'paragraphs',
          items: [
            '본 신학대학원은 온라인과 집중강의로 운영됩니다. 본 신학대학원에 입학하여, 아래와 같이 규정된 학점을 이수한 후 학위를 취득하게 됩니다.'
          ]
        },
        {
          type: 'cards',
          items: [
            {
              badge: 'Ph.D.',
              title: '철학박사 (Ph.D.) 과정',
              text: '본 신학대학원이 제공하는 Research Methodology 과정을 이수 한 후, Proposal 작성하여, 본 신학대학원의 추천으로, 연계된 신학대학원의 입학 심사를 받게 됩니다. 심사가 통과되면 Ph.D.과정에 들어가게 됩니다. 입학 후, 2-3년의 Research 과정에서 논문을 제출하여 통과되면, Ph.D. 학위를 받게 됩니다.'
            },
            {
              badge: 'Ph.D. in Leadership',
              title: '철학박사 (Ph.D. in Leadership) 과정',
              text: 'Beulah Heights University에 등록하여 60학점을 이수한 후 논문심사를 거쳐서 학위를 받습니다.'
            },
            {
              badge: 'Th.D.',
              title: '신학 박사 (Th.D.) 과정',
              text: '온라인 코스웍 4학기와 논문학기 (총 5학기) 과정으로서, 45학점을 이수하여 본 대학원의 학위를 받게 됩니다.'
            },
            {
              badge: 'D.ICS',
              title: '선교학 박사 (D.ICS) 과정',
              text: '온라인 코스웍 4학기와 논문학기 (총 5학기) 과정으로서, 45학점을 이수하여 본 대학원의 학위를 받게 됩니다.'
            },
            {
              badge: 'D.Min.',
              title: '목회학 박사 (D.Min.) 과정',
              text: '2년 4학기의 주간 집중 강의 코스웍 (24 학점)과 제 5학기의 논문 (9 학점) 과정으로서 Southwestern Reformed Seminary와 또는 본 대학원과 협약된 신학대학원에 등록되어 과정을 이수한 후 학위를 받게 됩니다.'
            },
            {
              badge: 'Th.M.',
              title: '신학 석사 (Th.M.) 과정',
              text: '3학기 과정으로서, 27학점을 이수하여 본 대학원의 학위를 받게 됩니다.'
            },
            {
              badge: 'M.Div.',
              title: '전문인 선교사를 위한 목회학 석사 (M.Div.) 과정',
              text: '현재 전문인 선교사 (Tentmaking Missionary)로 사역하거나, 직업적 전문인과 은퇴후 선교사가 되고자 하는 분들을 위한 목회학 석사 프로그램입니다. 3년 6학기로 주간 (Weekly) 집중강의 (Intensive) 방식으로 진행되며, 수업은 미주지역과 아시아지역에서 합니다. 졸업 시험과 목사 고시를 통해서 목사안수 가능합니다. 2016년 이래로 미국의 휴스톤에서 진행되었으며, 일본 동경에서 실시하고 있습니다. 졸업생들은 여러 교단에서 목사 안수를 받아 선교지에서 사역하고 있습니다.'
            }
          ]
        }
      ]
    },

    s1_5: {
      category: 'intro',
      badge: 'FINANCIAL INFORMATION',
      title: '등록금 및 납부 방법',
      subtitle: 'Southwestern Reformed Seminary (SRS) 등록금, 전형료 및 수수료 납부 안내',
      blocks: [
        {
          type: 'table',
          title: '등록금 및 전형료 안내',
          headers: ['과정 / 항목', '금액 (US Dollar)', '기준'],
          rows: [
            ['Th.D., D.Miss., Th.M.', '$2,000', '학기 당'],
            ['D.Min.', '$1,000', '학기 당 (6학점)'],
            ['M.Div.', '$1,800', '학기 당'],
            ['M.A. in Puritan Theology', '$500', '학기 당'],
            ['청강', '$250', '과목 당'],
            ['Application Fee (전형료)', '$100', 'Non-refundable']
          ],
          note: '※ 송금 시 금액은 수령금액 기준으로 합니다.'
        },
        {
          type: 'subheading',
          text: '등록금 및 수수료 납부 방법 (4가지)'
        },
        {
          type: 'cards',
          items: [
            {
              badge: '방법 1',
              title: '카카오 뱅크의 해외송금',
              text: '카카오 뱅크 어플리케이션의 해외 송금을 통해서 본교 은행 구좌로 송금하시면 됩니다. 본교 은행구좌번호는 srsadmissions@gmail.com 으로 문의하시면 됩니다.'
            },
            {
              badge: '방법 2',
              title: '일반 시중은행에서의 외환 송금',
              text: '시중 은행을 통해 외환 송금의 방법으로 본교 은행 구좌로 송금하시면 됩니다. 본교 은행구좌번호는 srsadmissions@gmail.com 으로 문의하시면 됩니다.'
            },
            {
              badge: '방법 3',
              title: 'PayPal로 납부',
              text: '1) 전형료(Application Fee) $100 (USD): 지원서를 내시면서 별도 납부합니다. "Pay Now" 클릭 전에 Student Name(영문)과 Student ID를 입력해 주세요.\n2) 등록금: "Pay Now" 클릭 후 Payment 화면의 "item price"란에 해당 금액(USD)을 직접 입력하고 update를 누르시면 invoice가 생성됩니다. 역시 Student Name(영문)과 Student ID를 입력해 주세요.'
            },
            {
              badge: '방법 4',
              title: '미국 내에서 Check로 납부',
              text: 'Pay to the order of: Southwestern Reformed Seminary\n보내실 주소: Southwestern Reformed Seminary, 1670 W. 12th Pl., Los Angeles, CA 90015\n연락처: srsadmissions@gmail.com & reformerkim@hanmail.net'
            }
          ]
        },
        {
          type: 'links',
          items: [
            {
              label: '페이팔 사용법.pdf (292.6K)',
              url: 'https://srs.education/bbs/download.php?bo_table=s1_5&wr_id=2&no=0',
              icon: 'fa-solid fa-file-pdf'
            },
            {
              label: '등록금-금액입력-방법.pdf (177.3K)',
              url: 'https://srs.education/bbs/download.php?bo_table=s1_5&wr_id=2&no=1',
              icon: 'fa-solid fa-file-pdf'
            }
          ]
        }
      ]
    },

    s1_4: {
      category: 'intro',
      badge: 'INQUIRY',
      title: '입학 · 행정 · 사무처 문의',
      subtitle: '입학원서 제출 및 행정 안내',
      blocks: [
        {
          type: 'cards',
          items: [
            {
              badge: 'Program Assistant · 사무과장',
              title: '에스더 김',
              text: '입학원서 제출 및 행정 문의\nE-mail: srsadmissions@gmail.com'
            },
            {
              badge: 'President · 총장',
              title: '김홍만 교수',
              text: '전화: 미국 213-322-4028\nE-mail: reformerkim@hanmail.net'
            }
          ]
        },
        {
          type: 'callout',
          title: '학교 위치 (Los Angeles, CA)',
          text: 'Main Office: 1670 W 12th Place, Los Angeles, CA 90015\nCampus: 1938 S. Western Ave, Los Angeles, CA 90010\nTel: 213-322-4028 | E-mail: srsadmissions@gmail.com'
        }
      ]
    },

    /* =======================================================================
       2. 대학원 과정
       ======================================================================= */
    s2_1: {
      category: 'graduate',
      badge: 'DEPARTMENTS',
      title: '학과 안내',
      subtitle: 'Southwestern Reformed Seminary 대학원 개설 학과 및 전공 분야',
      blocks: [
        {
          type: 'cards',
          items: [
            { badge: 'Th.D.', title: '신학 박사 (Th.D.)', text: '전공분야: 조직신학, 역사신학, 청교도 강해설교학.' },
            { badge: 'D.ICS / D.Miss', title: '선교학 박사 (D.ICS or D.Miss)', text: '전공분야: 선교신학, 선교전략, 선교역사.' },
            { badge: 'D.Min.', title: '목회학 박사 (D.Min. in Biblical Preaching)', text: '전공분야: 성경강해 설교학' },
            { badge: 'M.Div.', title: '목회학 석사 (M.Div.)', text: '전공분야: 목회학, 선교학 (전문인선교)' },
            { badge: 'M.A.', title: '청교도신학 문학석사 (M.A.)', text: '청교도신학의 전반적 연구: 신론, 인간론, 기독론, 구원론, 교회론, 종말론, 실천신학, 선교학' }
          ]
        }
      ]
    },

    s2_3: {
      category: 'graduate',
      badge: 'CURRICULUM OVERVIEW',
      title: '교과 과정 종합',
      subtitle: 'Ph.D. · Th.D. · D.ICS/D.Miss · D.Min. 교과과정 요약',
      blocks: [
        {
          type: 'courseGroups',
          groups: [
            {
              title: '철학 박사 (Ph.D.)',
              meta: 'Ph.D. in Theology (60 Units) / Ph.D. in Pastoral Leadership',
              courses: [
                'Ph.D. in Theology: Cohort Program',
                'Theological Courses (13 Subjects, 52 Unit)',
                'Dissertation (8 Unit)',
                'Ph.D. in Pastoral Leadership: Biblical Leadership 3 Courses',
                'Research Methodology 3 Courses',
                'Proposal Project',
                'Dissertation'
              ]
            },
            {
              title: '신학 박사 (Th.D.) — 총 48학점 (조직신학)',
              meta: '코스웍 4학기 온라인(학기당 3과목) + 5학기 논문학기',
              courses: [
                'ST 711 언약신학', 'ST 712 구속사와 하나님 나라', 'ST 713 교회와 세상', 'ST 714 웨스트민스터 표준문서의 신학',
                'ST 715 개혁주의 스콜라신학', 'ST 716 구원의 서정과 그리스도와의 연합', 'ST 717 로마서 신학', 'ST 718 성화와 목회',
                'ST 811 신론에서의 현대 신학적 이슈들', 'ST 812 인간론에서의 현대신학적 이슈들', 'ST 813 교회론에서의 현대 신학적 이슈들', 'ST 814 종말론에서의 현대 신학적 이슈들'
              ]
            },
            {
              title: '신학 박사 (Th.D.) — 청교도강해설교학',
              courses: [
                'PP 710 칼빈의 창세기 강해', 'PP 711 칼빈의 신명기 강해', 'PP 712 칼빈의 욥기 강해', 'PP 713 리차드 로저스의 사사기 강해',
                'PP 714 제임스 더램의 이사야 53장 강해', 'PP 715 제레마이어 버로우스의 호세아 강해', 'PP 716 칼빈의 에베소서 강해', 'PP 810 윌리엄 퍼킨스의 갈라디아서 강해',
                'PP 811 폴 베인스의 에베소서 강해', 'PP 812 존 데이브난트의 골로새서 강해', 'PP 813 존 오웬의 히브리서 강해', 'PP 814 토마스 맨톤의 유다서 강해',
                'PP 815 윌리엄 젠킨의 유다서 강해', 'PP 816 존 코튼의 요한계시록 강해'
              ]
            },
            {
              title: '신학 박사 (Th.D.) — 역사신학 · 논문',
              courses: [
                'HT 711 어거스틴 신학', 'HT 712 제롬 신학', 'HT 713 루터 신학', 'HT 714 칼빈 신학', 'HT 715 종교개혁과 교회론',
                'HT 716 스코트랜드 장로교 신학', 'HT 717 개혁주의 신앙고백서와 요리문답서 연구', 'HT 718 하이델베르크 요리문답서의 신학',
                'HT 719 교회사속에서의 전도자들의 신학과 방법', 'HT 720 설교 역사', 'HT 721 청교도 영적전쟁론', 'HT 722 존 에드워즈 신학',
                'HT 723 청교도 회심신학', 'HT 724 청교도 전도 신학', 'HT 725 부흥신학과 역사', 'HT 810 윌리엄 퍼킨스 신학',
                'HT 811 윌리엄 에임스 신학', 'HT 812 존 오웬 신학', 'HT 813 웨스트민스터 신앙고백서의 신학', 'HT 814 17세기 독일경건주의',
                'HT 815 조나단 에드워즈 신학', 'HT 816 존 웨슬리 신학', 'HT 817 프린스톤 신학', 'HT 818 19세기 남장로교 신학',
                'HT 819 19세기 성결신학', 'HT 820 아브라함 카이퍼의 신학', 'HT 910 20세기 오순절 신학', 'HT 911 그래샴 메첸 신학',
                'HT 912 칼 바르트 신학', 'HT 913 20세기 복음주의 신학', 'HT 914 코넬리우스 반틸 신학', 'HT 915 존 머레이 신학',
                'HT 916 미국장로교회의 분열사', 'HT 917 한국장로교회의 분열사', 'HT 918 20세기 현대신학', 'TD 921 논문 (9 학점)'
              ]
            },
            {
              title: '선교학 박사 (D.ICS / D.Miss) — 총 48학점',
              meta: '코스웍 4학기 온라인(학기당 3과목) + 5학기 논문학기',
              courses: [
                'MS 811 구약성경선교신학', 'MS 812 바울의 선교신학', 'MS 813 교회론과 선교신학', 'MS 814 종말론과 선교',
                'MS 815 타문화 속에서의 변증', 'MS 911 현대선교신학', 'MS 912 선교 전략론', 'MS 913 선교와 영적전쟁',
                'MS 914 선교와 신학교육', 'MS 915 선교사 리더십', 'MS 921 논문 (9 학점)'
              ]
            },
            {
              title: '목회학 박사 (D.Min. in Biblical Preaching) — 총 36학점',
              meta: '매 학기 집중강의(5일) 2과목 이수 + 논문 (9학점)',
              courses: [
                '[필수] DM 801 설교자와 성경 본문', '[필수] DM 802 강해설교 방법론', '[필수] DM 901 그리스도 중심 설교론', '[필수] DM 902 교리설교론',
                '[선택] DM 811 창세기 설교', '[선택] DM 812 시편 설교', '[선택] DM 813 잠언-전도서 설교', '[선택] DM 814 선지서 설교',
                '[선택] DM 911 비유 설교', '[선택] DM 912 서신서 설교', '[선택] DM 913 요한계시록 설교', 'DM 921 논문 (9 학점)'
              ]
            }
          ]
        }
      ]
    },

    s2_33: {
      category: 'graduate',
      badge: 'Ph.D. PROGRAM',
      title: '철학 박사 (Ph.D.)',
      subtitle: 'Ph.D. in Theology · Ph.D. in Leadership',
      blocks: [
        {
          type: 'cards',
          items: [
            {
              badge: 'Ph.D. in Theology',
              title: '신학 철학박사',
              text: '• Research Methodology 3 Courses\n• Theological Core Courses 3 Courses\n• Proposal Project\n• Dissertation'
            },
            {
              badge: 'Ph.D. in Leadership',
              title: '리더십 철학박사',
              text: '• Biblical Leadership 3 Courses\n• Research Methodology 3 Courses\n• Proposal Project\n• Dissertation'
            }
          ]
        }
      ]
    },

    s2_31: {
      category: 'graduate',
      badge: 'Th.D. PROGRAM',
      title: '신학 박사 (Th.D.)',
      subtitle: '총 48학점 · 온라인 코스웍 4학기 + 논문학기',
      blocks: [
        {
          type: 'callout',
          title: '이수 안내',
          text: '코스웍은 4학기 온라인으로 한 학기에 3 과목씩 (9학점) 진행되며, 4학기차에는 리서치 방법론을 수강하여야 하고, 코스웍을 마친 다음에, 5학기차는 논문학기이며, 논문을 완성하여 졸업합니다.'
        },
        {
          type: 'courseGroups',
          groups: [
            {
              title: '조직신학 (12과목)',
              courses: [
                'ST 711 언약신학', 'ST 712 구속사와 하나님 나라', 'ST 713 기독교 강요 신학', 'ST 714 웨스트민스터 표준문서의 신학',
                'ST 715 개혁주의 스콜라신학', 'ST 716 구원의 서정과 그리스도와의 연합', 'ST 717 로마서 신학', 'ST 718 성화와 목회',
                'ST 811 신론에서의 현대 신학적 이슈들', 'ST 812 인간론에서의 현대신학적 이슈들', 'ST 813 교회론에서의 현대 신학적 이슈들', 'ST 814 종말론에서의 현대 신학적 이슈들'
              ]
            },
            {
              title: '역사 신학 (41과목)',
              courses: [
                'HT 711 어거스틴 신학', 'HT 712 제롬 신학', 'HT 713 루터 신학', 'HT 714 칼빈 신학', 'HT 715 종교개혁과 교회론',
                'HT 716 스코트랜드 장로교 신학', 'HT 717 벨직 신앙고백서의 신학', 'HT 718 하이델베르크 요리문답서의 신학',
                'HT 719 교회사속에서의 전도자들의 신학과 방법', 'HT 720 설교 역사', 'HT 721 청교도 영적전쟁론', 'HT 722 존 에드워즈 신학',
                'HT 723 청교도 회심신학', 'HT 724 청교도 전도 신학', 'HT 725 부흥신학과 역사', 'HT 726 교회사 속에서 정통과 오류',
                'HT 727 칼빈주의 역사', 'HT 728 천로역정 강해', 'HT 810 윌리엄 퍼킨스 신학', 'HT 811 윌리엄 에임스 신학',
                'HT 812 존 오웬 신학', 'HT 813 웨스트민스터 신앙고백서의 신학', 'HT 814 17세기 독일경건주의', 'HT 815 조나단 에드워즈 신학',
                'HT 816 존 웨슬리 신학', 'HT 817 프린스톤 신학', 'HT 818 19세기 남장로교 신학', 'HT 819 19세기 성결신학',
                'HT 820 아브라함 카이퍼의 신학', 'HT 822 토마스 보스톤의 인간론', 'HT 823 스테판 찰녹의 신론', 'HT 824 존 오웬의 기독론',
                'HT 909 윌리엄 쉐드의 인간론', 'HT 910 20세기 오순절 신학', 'HT 911 그래샴 메첸 신학', 'HT 912 칼 바르트 신학',
                'HT 913 20세기 복음주의 신학', 'HT 914 코넬리우스 반틸 신학', 'HT 915 존 머레이 신학', 'HT 916 미국장로교회의 분열사',
                'HT 917 한국장로교회의 분열사', 'HT 918 20세기 현대신학'
              ]
            },
            {
              title: '청교도강해설교학 (20과목)',
              courses: [
                'PP 710 칼빈의 창세기 강해', 'PP 711 칼빈의 신명기 강해', 'PP 712 칼빈의 욥기 강해', 'PP 713 리차드 로저스의 사사기 강해',
                'PP 714 제임스 더램의 이사야 53장 강해', 'PP 715 제레마이어 버로우스의 호세아 강해', 'PP 716 칼빈의 에베소서 강해',
                'PP 717 토마스 맨톤의 시편 119편 강해', 'PP 718 로버트 레이톤의 베드로전서 강해', 'PP 808 메튜 풀의 마태복음 강해',
                'PP 809 윌리엄 퍼킨스의 설교학', 'PP 810 윌리엄 퍼킨스의 갈라디아서 강해', 'PP 811 폴 베인스의 에베소서 강해',
                'PP 812 존 데이브난트의 골로새서 강해', 'PP 813 존 오웬의 히브리서 강해', 'PP 814 토마스 맨톤의 유다서 강해',
                'PP 815 윌리엄 젠킨의 유다서 강해', 'PP 816 존 코튼의 요한계시록 강해', 'PP 817 토마스 카트라이트의 골로새서 강해', 'PP 908 매튜 풀의 로마서 강해'
              ]
            },
            {
              title: '연구 및 논문',
              courses: [
                'TD 920 리서치 방법론 (Research Methodology) (3 학점)',
                'TD 921 논문 (Dissertation) (9 학점)'
              ]
            }
          ]
        }
      ]
    },

    s2_39: {
      category: 'graduate',
      badge: 'D.ICS / D.MISS PROGRAM',
      title: '선교학 박사 (D.ICS, or D.Miss)',
      subtitle: 'Doctor of Intercultural Studies, or Doctor of Missiology · 총 48학점 (과목당 3학점)',
      blocks: [
        {
          type: 'callout',
          title: '이수 안내',
          text: '코스웍은 한 학기에 3 과목씩 온라인 강의로 진행되며, 4학기차에는 리서치 방법론을 수강해야 하고, 코스웍을 마친 다음에 5학기차는 논문학기이며, 논문을 완성하여 졸업합니다.'
        },
        {
          type: 'courseGroups',
          groups: [
            {
              title: '선교신학 · 전략 (700번대)',
              courses: [
                'MS 710 구약성경선교신학', 'MS 711 바울의 선교신학', 'MS 712 사도행전에 나타난 선교신학', 'MS 713 기독론과 선교신학',
                'MS 714 성령론과 전도', 'MS 715 종말론과 선교', 'MS 716 타문화 속에서의 변증', 'MS 717 상황화 신학', 'MS 722 현대 선교전략'
              ]
            },
            {
              title: '문화 · 변증 · 영성 (800번대)',
              courses: [
                'MS 810 세계관과 문화분석', 'MS 811 영적전쟁론', 'MS 812 선교와 부흥', 'MS 813 선교와 교리교육',
                'MS 814 전도설교 방법론', 'MS 815 현대선교신학', 'MS 816 기독교와 이슬람', 'MS 817 문화변증론',
                'MS 818 기독교 역사와 변증', 'MS 819 기독교 역사와 전도', 'MS 820 제자도 신학', 'MS 820 선교사 영성', 'MS 821 언약과 선교'
              ]
            },
            {
              title: '선교사 · 선교역사 (900번대)',
              courses: [
                'MS 910 데이비드 브레이너드와 선교사의 영성', 'MS 911 존 엘리어트의 선교원리', 'MS 912 조나단 에드워즈의 선교 신학',
                'MS 913 토마스 찰머스의 선교신학', 'MS 914 19세기 구프린스톤의 선교신학', 'MS 915 네비우스의 선교정책',
                'MS 916 선교 전략사', 'MS 917 20세기 복음주의 선교신학', 'MS 918 20세기 에큐메니칼 선교신학'
              ]
            },
            {
              title: '연구 및 논문',
              courses: [
                'MS 920 리서치 방법론 (3 학점)',
                'MS 921 논문 (9 학점)'
              ]
            }
          ]
        }
      ]
    },

    s2_34: {
      category: 'graduate',
      badge: 'D.MIN. PROGRAM',
      title: '목회학 박사 (성경강해 설교학)',
      subtitle: 'D.Min. in Biblical Preaching · 총 36학점 (2년 6학기 주간 집중강의)',
      blocks: [
        {
          type: 'callout',
          title: '이수 안내',
          text: '2년 6학기 과정으로서, 매 학기마다 2과목을 주간 집중 강의로 진행합니다. 졸업에 필요한 학점은 36학점 입니다.'
        },
        {
          type: 'courseGroups',
          groups: [
            {
              title: '필수과목 (과목당 3학점)',
              courses: [
                'DM 801 설교와 성경신학', 'DM 802 강해설교의 원리', 'DM 803 강해설교의 기술',
                'DM 804 설교구조와 개요 작성 기술', 'DM 901 그리스도 중심 설교론', 'DM 902 교리설교론', 'DM 903 삼위일체론적 설교론'
              ]
            },
            {
              title: '선택과목 (과목당 3학점)',
              courses: [
                'DM 810 장르별 설교론', 'DM 811 창세기 설교', 'DM 812 시편 설교', 'DM 813 잠언-전도서 설교',
                'DM 814 선지서 설교', 'DM 911 비유 설교', 'DM 912 서신서 설교', 'DM 913 요한계시록 설교',
                'DM 918 구속사적 설교', 'DM 919 전도설교론', 'DM 920 내러티브 설교론'
              ]
            },
            {
              title: '논문 (9 학점)',
              courses: ['DM 921 논문 (Project or Dissertation)']
            }
          ]
        }
      ]
    },

    s2_35: {
      category: 'graduate',
      badge: 'M.DIV. PROGRAM',
      title: '목회학 석사 (M.Div.)',
      subtitle: '총 90학점 · 교회사와 조직신학 2트랙 진행',
      blocks: [
        {
          type: 'courseGroups',
          groups: [
            {
              title: '성경신학 · 원어 (BT / OT / NT)',
              courses: [
                'BT 611 성경연구 방법론', 'BT 612 성경해석학', 'OT 500 히브리어 1', 'OT 511 모세오경', 'OT 512 역사서',
                'OT 513 시편', 'OT 514 지혜서', 'OT 516 대선지서', 'OT 517 소선지서', 'OT 611 구약에서의 그리스도',
                'NT 500 헬라어 1', 'NT 511 복음서', 'NT 512 바울서신서', 'NT 513 일반서신서', 'NT 514 요한계시록',
                'NT 515 사도행전', 'NT 522 요한복음', 'NT 523 로마서'
              ]
            },
            {
              title: '조직신학 (ST)',
              courses: [
                'ST 511 조직신학 I', 'ST 512 조직신학 II', 'ST 513 조직신학 III', 'ST 514 조직신학 IV',
                'ST 521 신론', 'ST 522 인간론', 'ST 523 기독론', 'ST 524 구원론', 'ST 525 교회론',
                'ST 526 종말론', 'ST 610 기독교 윤리학', 'ST 611 언약신학'
              ]
            },
            {
              title: '역사신학 (HT)',
              courses: [
                'HT 511 교회사 I', 'HT 512 교회사 II', 'HT 513 교회사 III', 'HT 514 교회사 IV',
                'HT 521 초대교회사', 'HT 522 중세교회사', 'HT 523 종교개혁사', 'HT 524 근대교회사', 'HT 525 현대교회사',
                'HT 610 웨스트민스터 신앙고백서', 'HT 611 이단종파사', 'HT 612 기독교강요 연구',
                'HT 613 어거스틴 신학', 'HT 614 루터 신학', 'HT 615 칼빈 신학'
              ]
            },
            {
              title: '선교학 · 실천신학 · 상담 (MS / PT / PY)',
              courses: [
                'MS 508 선교학', 'MS 512 선교와 부흥', 'MS 610 선교역사', 'MS 611 이슬람선교',
                'PT 501 설교학', 'PT 504 전도신학', 'PT 505 목회학', 'PT 507 기독교교육', 'PT 509 교회개척론과 실제',
                'PT 511 교리설교', 'PT 512 기도신학', 'PT 513 리더십과 행정', 'PT 514 도시선교',
                'PT 611 의사소통원리', 'PT 612 교리설교와 교육', 'PY 506 기독교 상담'
              ]
            }
          ]
        },
        {
          type: 'paragraphs',
          items: [
            '※ 개설 과목의 순서는 변경될 수 있습니다.',
            '※ 교회사와 조직신학은 2 트랙으로 진행됩니다.'
          ]
        }
      ]
    },

    s2_36: {
      category: 'graduate',
      badge: 'M.A. PROGRAM',
      title: '문학 석사 (Master of Arts)',
      subtitle: '2년 6학기 (48학점) · 등록금 한 학기당 $500',
      blocks: [
        {
          type: 'courseGroups',
          groups: [
            {
              title: '문학석사 (성경신학전공) — 2년 6학기 (48학점)',
              courses: [
                'OT 511 모세오경', 'OT 512 역사서', 'OT 513 시편', 'OT 514 지혜서', 'OT 516 대선지서', 'OT 517 소선지서',
                'NT 511 복음서', 'NT 515 사도행전', 'NT 522 요한복음', 'NT 523 로마서', 'NT 524 목회서신', 'NT 514 요한계시록'
              ]
            },
            {
              title: '문학석사 (조직-역사신학전공) — 2년 6학기 (48학점)',
              courses: [
                'ST 521 신론', 'ST 522 인간론', 'ST 523 기독론', 'ST 524 구원론', 'ST 525 교회론', 'ST 526 종말론',
                'HT 521 초대교회사', 'HT 522 중세교회사', 'HT 523 종교개혁사', 'HT 524 근대교회사', 'HT 526 장로교회사', 'HT 531 신학사'
              ]
            }
          ]
        },
        {
          type: 'callout',
          title: '등록금 안내',
          text: '등록금은 한 학기 당 $500 입니다.'
        }
      ]
    },

    /* =======================================================================
       3. 선교사연장교육과정
       ======================================================================= */
    s7_1: {
      category: 'extension',
      badge: 'MISSIONARY EXTENSION',
      title: '선교사 연장 교육과정 안내',
      subtitle: '교수진이 선교 현장으로 직접 찾아가는 집중 신학교육',
      blocks: [
        {
          type: 'list',
          items: [
            '본 신학대학원의 선교사 연장 교육과정은 본교의 교수들이 선교사들의 선교 현장으로 가서 학문적, 실천적 필요를 제공합니다.',
            '본 신학대학원의 선교사 연장 교육과정은 1년에 2~3학기로 구성되며, 매 학기의 강의는 집중강의 방식으로 1~2주간 진행됩니다.',
            '장학금의 특전이 있습니다.',
            '강의 지역은 미국, 캐나다, 동남아시아, 중동, 유럽, 중남미, 아프리카 입니다.'
          ]
        }
      ]
    },

    s7_2: {
      category: 'extension',
      badge: 'EXTENSION M.A.',
      title: '선교학 문학석사',
      subtitle: '총 48학점 · 과목당 3학점',
      blocks: [
        {
          type: 'courseGroups',
          groups: [
            {
              title: '개설 과목 (30과목)',
              courses: [
                'OT 511 모세오경', 'OT 512 역사서', 'OT 516 대선지서', 'OT 517 소선지서', 'OT 611 구약에서의 그리스도',
                'NT 511 공관복음서', 'NT 513 사도행전', 'NT 514 바울서신서', 'NT 516 요한계시록',
                'ST 521 신론', 'ST 522 인간론', 'ST 523 기독론', 'ST 524 구원론', 'ST 525 교회론', 'ST 526 종말론',
                'HT 521 초대교회사', 'HT 522 중세교회사', 'HT 523 종교개혁사', 'HT 524 근대교회사', 'HT 525 현대교회사', 'HT 611 이단종파사',
                'MS 508 선교학', 'MS 509 선교와 문화, 세계관', 'MS 510 선교와 교회 개척', 'MS 511 선교와 교리교육',
                'MS 512 선교와 부흥', 'MS 610 선교역사', 'MS 611 이슬람선교', 'PT 504 전도신학', 'PT 513 리더십'
              ]
            }
          ]
        },
        {
          type: 'paragraphs',
          items: ['※ 과목당 3학점 · 개설 과목의 순서는 변경될 수 있습니다.']
        }
      ]
    },

    s7_3: {
      category: 'extension',
      badge: 'EXTENSION M.DIV.',
      title: '선교학 목회학석사',
      subtitle: '총 90학점 · 과목당 3학점',
      blocks: [
        {
          type: 'courseGroups',
          groups: [
            {
              title: '개설 과목 (45과목)',
              courses: [
                'OT 511 모세오경', 'OT 512 역사서', 'OT 513 시편', 'OT 514 지혜서', 'OT 516 대선지서', 'OT 517 소선지서', 'OT 611 구약에서의 그리스도',
                'NT 511 공관복음서', 'NT 512 요한복음', 'NT 513 사도행전', 'NT 514 바울서신서', 'NT 515 일반서신서', 'NT 516 요한계시록',
                'ST 521 신론', 'ST 522 인간론', 'ST 523 기독론', 'ST 524 구원론', 'ST 525 교회론', 'ST 526 종말론', 'ST 610 기독교 윤리학', 'ST 611 언약신학',
                'HT 521 초대교회사', 'HT 522 중세교회사', 'HT 523 종교개혁사', 'HT 524 근대교회사', 'HT 525 현대교회사', 'HT 610 웨스트민스터 신앙고백서 신학',
                'HT 611 이단종파사', 'HT 612 기독교강요 연구', 'HT 613 어거스틴 신학', 'HT 614 루터 신학', 'HT 615 칼빈 신학',
                'MS 508 선교학', 'MS 509 선교와 문화, 세계관', 'MS 510 선교와 교회 개척', 'MS 511 선교와 교리교육', 'MS 512 선교와 부흥',
                'MS 610 선교역사', 'MS 611 이슬람선교', 'PT 501 설교학', 'PT 504 전도신학', 'PT 513 리더십', 'PY 506 기독교 상담',
                'NT 500 헬라어 1', 'OT 500 히브리어 1'
              ]
            }
          ]
        },
        {
          type: 'paragraphs',
          items: ['※ 과목당 3학점 · 개설 과목의 순서는 변경될 수 있습니다.']
        }
      ]
    },

    s7_4: {
      category: 'extension',
      badge: 'EXTENSION D.ICS / D.MISS',
      title: '선교학 박사 (D.ICS, or D.Miss)',
      subtitle: 'Doctor of Intercultural Studies, or Doctor of Missiology · 총 45학점',
      blocks: [
        {
          type: 'callout',
          title: '이수 안내',
          text: '코스웍은 한 학기에 3 과목씩 (9학점) 온라인 강의로 진행되며, 4학기의 코스웍을 마친 다음에 5학기차는 논문학기이며, 논문을 완성하여 졸업합니다.'
        },
        {
          type: 'courseGroups',
          groups: [
            {
              title: '개설 과목 및 논문',
              courses: [
                'MS 710 구약성경선교신학', 'MS 711 바울의 선교신학', 'MS 712 사도행전에 나타난 선교신학', 'MS 713 기독론과 선교신학',
                'MS 714 성령론과 전도', 'MS 715 종말론과 선교', 'MS 716 타문화 속에서의 변증', 'MS 717 상황화 신학', 'MS 722 현대 선교전략',
                'MS 810 세계관과 문화분석', 'MS 811 영적전쟁론', 'MS 812 선교와 부흥', 'MS 813 선교와 교리교육',
                'MS 814 전도설교 방법론', 'MS 815 현대선교신학', 'MS 816 기독교와 이슬람', 'MS 817 문화변증론',
                'MS 818 기독교 역사와 변증', 'MS 819 기독교 역사와 전도', 'MS 820 선교사 영성', 'MS 821 언약과 선교',
                'MS 910 데이비드 브레이너드와 선교사의 영성', 'MS 911 존 엘리어트의 선교원리', 'MS 912 조나단 에드워즈의 선교 신학',
                'MS 913 토마스 찰머스의 선교신학', 'MS 914 19세기 구프린스톤의 선교신학', 'MS 915 네비우스의 선교정책',
                'MS 916 선교 전략사', 'MS 917 20세기 복음주의 선교신학', 'MS 918 20세기 에큐메니칼 선교신학', 'MS 921 논문 (9 학점)'
              ]
            }
          ]
        }
      ]
    },

    /* =======================================================================
       4. 입학 안내
       ======================================================================= */
    s3_1: {
      category: 'admissions',
      badge: 'ADMISSIONS GUIDE',
      title: '신입생 모집요강',
      subtitle: '과정별 지원자격 및 입학지원서 제출 방법',
      blocks: [
        {
          type: 'table',
          title: '과정별 지원 자격',
          headers: ['과정', '지원 자격'],
          rows: [
            ['신학 박사 (Th.D.) 과정', '목회학 석사 (M.Div.) 학위 이상 소지자'],
            ['선교학 박사 (D.ICS or D.Miss) 과정', '목회학 석사 (M.Div.) 학위 이상 소지자'],
            ['목회학 박사 (D.Min.) 과정', '목회학 석사 (M.Div.)와 동등학위 (Equivalent) 소지자로서 3년 이상 사역 경험자'],
            ['신학 석사 (Th.M.) 과정', '목회학 석사 (M.Div.)와 동등학위 (Equivalent) 이상 소지자'],
            ['목회학 석사 (M.Div.) 과정', '학사 학위 (B.A.) 소지자 이상자'],
            ['목회학 석사 (KRS) 과정', '학사 학위 (B.A.) 소지자 이상자']
          ]
        },
        {
          type: 'subheading',
          text: '입학지원서 제출 방법'
        },
        {
          type: 'list',
          ordered: true,
          items: [
            '입학지원서를 다운로드 받습니다. (아래 링크)',
            '입학지원서를 작성합니다.',
            '학부를 비롯해서 이후의 학교 성적 증명서를 제출합니다.',
            '제출 방법은 먼저 입학원서와 성적증명서를 스캔하여 srsadmissions@gmail.com 으로 제출합니다.',
            '상기의 서류들을 입학지원 수수료 (미화 100불을 Money Order로 만들어서)와 함께 아래의 주소로 등기우편으로 보냅니다.\nSouthwestern Reformed Seminary, 1670 W 12th Pl, Los Angeles, CA 90015, U.S.A.'
          ]
        },
        {
          type: 'links',
          items: [
            {
              label: '입학지원서 다운로드 (SRS_application_KOR.hwp · 57KB)',
              url: 'http://srs.education/SRS_application_KOR.hwp',
              icon: 'fa-solid fa-file-arrow-down'
            },
            {
              label: '이메일 제출: srsadmissions@gmail.com',
              url: 'mailto:srsadmissions@gmail.com',
              icon: 'fa-solid fa-envelope'
            }
          ]
        }
      ]
    }
  }
};
