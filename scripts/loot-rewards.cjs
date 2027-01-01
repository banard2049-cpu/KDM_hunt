// Official reward tables, transcribed from the bundled rulebooks.
module.exports={
  "atnas": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 2,
              "steps": [
                {
                  "op": "take",
                  "name": "Perfect Hide",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 3,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 2
                }
              ]
            },
            {
              "min": 7,
              "max": null,
              "steps": [
                {
                  "op": "note",
                  "text": "营地获得 2 人口，他们获得新生儿的增益。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 2,
              "steps": [
                {
                  "op": "take",
                  "name": "Perfect Hide",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 3,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 3
                }
              ]
            },
            {
              "min": 7,
              "max": null,
              "steps": [
                {
                  "op": "note",
                  "text": "营地获得 3 人口，他们获得新生儿的增益。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 2,
              "steps": [
                {
                  "op": "take",
                  "name": "Perfect Hide",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 3,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 4
                }
              ]
            },
            {
              "min": 7,
              "max": null,
              "steps": [
                {
                  "op": "note",
                  "text": "营地获得 4 人口，他们获得新生儿的增益。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "black-knight": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Black Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "获得下一级挑战之钟发明；结算 Darkened Workshop。集体劳作等奖励见原图。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败黑骑士？",
          "type": "boolean"
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Black Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "获得下一级挑战之钟发明；结算 Darkened Workshop。集体劳作等奖励见原图。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败黑骑士？",
          "type": "boolean"
        }
      ]
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Black Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "获得下一级挑战之钟发明；结算 Darkened Workshop。集体劳作等奖励见原图。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败黑骑士？",
          "type": "boolean"
        }
      ]
    }
  },
  "bone-eaters": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "repeat",
          "count": {
            "input": "kills"
          },
          "steps": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "奖励骰",
              "rows": [
                {
                  "min": 1,
                  "max": 6,
                  "steps": []
                },
                {
                  "min": 7,
                  "max": 9,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    }
                  ]
                },
                {
                  "min": 10,
                  "max": 10,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    },
                    {
                      "op": "if",
                      "key": "scalpelAvailable",
                      "yes": [
                        {
                          "op": "take",
                          "name": "Royal Scalpel",
                          "count": 1,
                          "once": true
                        }
                      ],
                      "no": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "op": "take",
          "name": "Perfect Bone",
          "count": 1
        },
        {
          "op": "note",
          "text": "其他幸存者奖励和后续狩猎选择见原图。"
        }
      ],
      "inputs": [
        {
          "key": "kills",
          "label": "本次实际击败的食骨者数量",
          "type": "number",
          "min": 0,
          "max": 5
        },
        {
          "key": "scalpelAvailable",
          "label": "本战役是否尚未通过此奖励获得皇家解剖刀？",
          "type": "boolean"
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "repeat",
          "count": {
            "input": "kills"
          },
          "steps": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "奖励骰",
              "rows": [
                {
                  "min": 1,
                  "max": 6,
                  "steps": []
                },
                {
                  "min": 7,
                  "max": 9,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    }
                  ]
                },
                {
                  "min": 10,
                  "max": 10,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    },
                    {
                      "op": "if",
                      "key": "scalpelAvailable",
                      "yes": [
                        {
                          "op": "take",
                          "name": "Royal Scalpel",
                          "count": 1,
                          "once": true
                        }
                      ],
                      "no": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "op": "take",
          "name": "Shawl of Determination",
          "count": 1
        },
        {
          "op": "note",
          "text": "其他幸存者奖励和后续狩猎选择见原图。"
        }
      ],
      "inputs": [
        {
          "key": "kills",
          "label": "本次实际击败的食骨者数量",
          "type": "number",
          "min": 0,
          "max": 5
        },
        {
          "key": "scalpelAvailable",
          "label": "本战役是否尚未通过此奖励获得皇家解剖刀？",
          "type": "boolean"
        }
      ]
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "repeat",
          "count": {
            "input": "kills"
          },
          "steps": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "奖励骰",
              "rows": [
                {
                  "min": 1,
                  "max": 6,
                  "steps": []
                },
                {
                  "min": 7,
                  "max": 9,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    }
                  ]
                },
                {
                  "min": 10,
                  "max": 10,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    },
                    {
                      "op": "if",
                      "key": "scalpelAvailable",
                      "yes": [
                        {
                          "op": "take",
                          "name": "Royal Scalpel",
                          "count": 1,
                          "once": true
                        }
                      ],
                      "no": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "op": "take",
          "name": "Royal Decorations",
          "count": 1
        },
        {
          "op": "note",
          "text": "获得皇家饰品的幸存者还获得“饥不择食”损伤。"
        }
      ],
      "inputs": [
        {
          "key": "kills",
          "label": "本次实际击败的食骨者数量",
          "type": "number",
          "min": 0,
          "max": 5
        },
        {
          "key": "scalpelAvailable",
          "label": "本战役是否尚未通过此奖励获得皇家解剖刀？",
          "type": "boolean"
        }
      ]
    },
    "level-4": {
      "type": "automatic",
      "steps": [
        {
          "op": "repeat",
          "count": {
            "input": "kills"
          },
          "steps": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "奖励骰",
              "rows": [
                {
                  "min": 1,
                  "max": 6,
                  "steps": []
                },
                {
                  "min": 7,
                  "max": 9,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    }
                  ]
                },
                {
                  "min": 10,
                  "max": 10,
                  "steps": [
                    {
                      "op": "draw",
                      "deck": "basic",
                      "count": 1
                    },
                    {
                      "op": "if",
                      "key": "scalpelAvailable",
                      "yes": [
                        {
                          "op": "take",
                          "name": "Royal Scalpel",
                          "count": 1,
                          "once": true
                        }
                      ],
                      "no": []
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "op": "take",
          "name": "Bone Charm",
          "count": 1
        },
        {
          "op": "note",
          "text": "其他幸存者奖励和后续狩猎选择见原图。"
        }
      ],
      "inputs": [
        {
          "key": "kills",
          "label": "本次实际击败的食骨者数量",
          "type": "number",
          "min": 0,
          "max": 5
        },
        {
          "key": "scalpelAvailable",
          "label": "本战役是否尚未通过此奖励获得皇家解剖刀？",
          "type": "boolean"
        }
      ]
    }
  },
  "butcher": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "屠夫消失，无卡牌奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "资源数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "破碎的提灯数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                },
                {
                  "op": "note",
                  "text": "还获得一块新鲜的大肉块，只能在此时立即使用，可再生 1 个被肢解的身体部位。"
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Forsaker Mask (CE)",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "屠夫消失，无卡牌奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "资源数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "破碎的提灯数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                },
                {
                  "op": "note",
                  "text": "还获得一块新鲜的大肉块，只能在此时立即使用，可再生 1 个被肢解的身体部位。"
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Forsaker Mask (CE)",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "屠夫消失，无卡牌奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "资源数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Butcher Cleaver",
                  "count": 1
                },
                {
                  "op": "roll",
                  "sides": 5,
                  "bonus": 0,
                  "label": "破碎的提灯数量骰",
                  "rows": [
                    {
                      "min": 1,
                      "max": 1,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 1,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 2,
                      "max": 2,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 2,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 3,
                      "max": 3,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 3,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 4,
                      "max": 4,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 4,
                          "deck": "basic"
                        }
                      ]
                    },
                    {
                      "min": 5,
                      "max": 5,
                      "steps": [
                        {
                          "op": "take",
                          "name": "Broken Lantern",
                          "count": 5,
                          "deck": "basic"
                        }
                      ]
                    }
                  ]
                },
                {
                  "op": "note",
                  "text": "还获得一块新鲜的大肉块，只能在此时立即使用，可再生 1 个被肢解的身体部位。"
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Forsaker Mask (CE)",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        },
        {
          "op": "if",
          "key": "maskAvailable",
          "yes": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "等级 3 额外面具骰",
              "rows": [
                {
                  "min": 1,
                  "max": 1,
                  "steps": []
                },
                {
                  "min": 2,
                  "max": 10,
                  "steps": [
                    {
                      "op": "take",
                      "name": "Forsaker Mask (CE)",
                      "count": 1,
                      "once": true
                    },
                    {
                      "op": "note",
                      "text": "指定一名幸存者获得离弃者面具。每场战役仅可通过此额外判定获得一次。"
                    }
                  ]
                }
              ]
            }
          ],
          "no": []
        }
      ],
      "inputs": [
        {
          "key": "maskAvailable",
          "label": "本战役是否尚未通过等级 3 的额外判定获得离弃者面具？",
          "type": "boolean"
        }
      ]
    }
  },
  "crimson-crocodile": {
    "prologue-crimson-crocodile": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "获得「猩红玻璃厂」营地地点。每名获胜幸存者获得 +1 狩猎经验。随后创建营地。"
        }
      ],
      "inputs": []
    },
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 5
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 5
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "take",
          "name": "Irregular Optic Nerve",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 5
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "if",
          "key": "bloodletting",
          "yes": [
            {
              "op": "roll",
              "sides": 10,
              "bonus": 0,
              "label": "奖励骰",
              "rows": [
                {
                  "min": 1,
                  "max": 4,
                  "steps": [],
                  "label": "未获得额外血泪"
                },
                {
                  "min": 5,
                  "max": 10,
                  "steps": [
                    {
                      "op": "take",
                      "name": "Blood Diamond Tear",
                      "count": 1
                    }
                  ],
                  "label": "获得钻石血泪"
                }
              ]
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": [
        {
          "key": "bloodletting",
          "label": "营地是否已发明“放血”？",
          "type": "boolean"
        }
      ]
    }
  },
  "dragon-king": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "take",
          "name": "Pituitary Gland",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Shining Liver",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "death-of-the-dragon-king": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "结算龙王之死结局。此特殊决战没有普通龙王资源奖励。"
        }
      ],
      "inputs": []
    }
  },
  "dung-beetle-knight": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "take",
          "name": "Preserved Caustic Dung",
          "count": 2
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 7
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "take",
          "name": "Preserved Caustic Dung",
          "count": 3
        },
        {
          "op": "take",
          "name": "Scell",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 8
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Preserved Caustic Dung",
          "count": 3
        },
        {
          "op": "take",
          "name": "Scell",
          "count": 1
        },
        {
          "op": "take",
          "name": "Calcified Juggernaut Blade",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "the-old-master": {
      "type": "manual",
      "note": "年老大师的胜利文字在模组图片中被水印遮挡，无法可靠核对奖励。请查实体规则并在下方手动拿牌，不套用普通等级 3 的奖励。"
    }
  },
  "flower-knight": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "take",
          "name": "Flower Knight Badge",
          "count": 1
        },
        {
          "op": "note",
          "text": "将「花瓣螺旋」加入营地发明牌堆。下个营地阶段结算「记忆中的景象」。狩猎经验、武器熟练度和其他效果见原图。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "take",
          "name": "Flower Knight Badge",
          "count": 1
        },
        {
          "op": "note",
          "text": "将「花瓣螺旋」加入营地发明牌堆。下个营地阶段结算「记忆中的景象」。狩猎经验、武器熟练度和其他效果见原图。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Flower Knight Badge",
          "count": 1
        },
        {
          "op": "take",
          "name": "Sleeping Virus Flower",
          "count": 1
        },
        {
          "op": "note",
          "text": "将「花瓣螺旋」加入营地发明牌堆。下个营地阶段结算「记忆中的景象」。狩猎经验、武器熟练度和其他效果见原图。"
        }
      ],
      "inputs": []
    }
  },
  "gambler": {
    "level-4": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "归档「护梦者」营地地点，获得「游戏露台」营地地点。无固定资源卡奖励。"
        }
      ],
      "inputs": []
    }
  },
  "godhand": {
    "level-4": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "结算“尾声 · 胜利”故事事件，无固定资源卡奖励。"
        }
      ],
      "inputs": []
    }
  },
  "gold-smoke-knight": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "结算“游戏结束”故事事件，无固定资源卡奖励。"
        }
      ],
      "inputs": []
    }
  },
  "gorm": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Stomach Lining",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "king": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 5
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 7
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 10
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "king-s-man": {
    "level-1": {
      "type": "automatic",
      "inputs": [],
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 2,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Monster Organ",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "note",
                  "text": "每名幸存者获得一个随机战斗技艺。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Steel Sword",
                  "count": 1
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "结算「王的诅咒」及规则书列出的其他效果。"
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "inputs": [],
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 2,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Monster Organ",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "note",
                  "text": "每名幸存者获得一个随机战斗技艺。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Steel Sword",
                  "count": 1
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "结算「王的诅咒」及规则书列出的其他效果。"
        }
      ]
    },
    "level-3": {
      "type": "automatic",
      "inputs": [],
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 2,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Monster Organ",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "note",
                  "text": "每名幸存者获得一个随机战斗技艺。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Steel Sword",
                  "count": 1
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "结算「王的诅咒」及规则书列出的其他效果。"
        }
      ]
    }
  },
  "killenium-butcher": {
    "killenium-butcher-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Killenium Cleaver",
          "count": 1
        },
        {
          "op": "roll",
          "sides": 5,
          "bonus": 0,
          "label": "破碎的提灯数量骰",
          "rows": [
            {
              "min": 1,
              "max": 1,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 2,
              "max": 2,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 2,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 3,
              "max": 3,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 3,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 4,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 4,
                  "deck": "basic"
                }
              ]
            },
            {
              "min": 5,
              "max": 5,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 5,
                  "deck": "basic"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "每名幸存者获得 +2 勇气和 +2 狩猎经验。获得 +1 武器熟练度或等同于怪物等级的切肉刀熟练度。另按原图手动随机获得 1 盏战利品提灯稀有装备。"
        }
      ],
      "inputs": []
    },
    "killenium-butcher-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Killenium Cleaver",
          "count": 1
        },
        {
          "op": "take",
          "name": "Forsaker Mask (CE)",
          "count": 1
        },
        {
          "op": "take",
          "name": "Broken Lantern",
          "count": 5,
          "deck": "basic"
        },
        {
          "op": "take",
          "name": "Cold Living Flesh",
          "count": 1
        },
        {
          "op": "note",
          "text": "每名幸存者获得 +2 勇气和 +2 狩猎经验。获得 +1 武器熟练度或等同于怪物等级的切肉刀熟练度。另按原图手动随机获得 1 盏战利品提灯稀有装备。"
        }
      ],
      "inputs": []
    }
  },
  "lion-knight": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Lion Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "结算“中场休息”故事事件。"
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败狮骑士？",
          "type": "boolean"
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Lion Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "结算“中场休息”故事事件。"
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败狮骑士？",
          "type": "boolean"
        }
      ]
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "first",
          "yes": [
            {
              "op": "take",
              "name": "Lion Knight Badge",
              "count": 1
            }
          ],
          "no": []
        },
        {
          "op": "note",
          "text": "结算“大结局”故事事件。"
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": [
        {
          "key": "first",
          "label": "是否第一次击败狮骑士？",
          "type": "boolean"
        }
      ]
    }
  },
  "lion-god": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 8
        },
        {
          "op": "take",
          "name": "Iron",
          "count": 1
        },
        {
          "op": "take",
          "name": "Necromancer's Eye",
          "count": 1
        },
        {
          "op": "note",
          "text": "若营地既没有「知识蠕虫」发明，也没有死灵法师（亡灵巫师），结算「知识蠕虫」故事事件。其他传承效果见原图。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 10
        },
        {
          "op": "take",
          "name": "Iron",
          "count": 2
        },
        {
          "op": "take",
          "name": "Golden Plate",
          "count": 1
        },
        {
          "op": "note",
          "text": "若营地既没有「知识蠕虫」发明，也没有死灵法师（亡灵巫师），结算「知识蠕虫」故事事件。其他传承效果见原图。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 12
        },
        {
          "op": "take",
          "name": "Iron",
          "count": 3
        },
        {
          "op": "take",
          "name": "Lion God Statue",
          "count": 1
        },
        {
          "op": "note",
          "text": "若营地既没有「知识蠕虫」发明，也没有死灵法师（亡灵巫师），结算「知识蠕虫」故事事件。其他传承效果见原图。"
        }
      ],
      "inputs": []
    }
  },
  "lonely-tree": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Jagged Marrow Fruit",
          "count": 1
        },
        {
          "op": "note",
          "text": "决战板上每有 1 个噩梦果实，手动抽取 1 张随机基础资源。仍挂在树枝上的果实不计。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Blistering Plasma Fruit",
          "count": 1
        },
        {
          "op": "note",
          "text": "决战板上每有 1 个噩梦果实，手动抽取 1 张随机基础资源。仍挂在树枝上的果实不计。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Porous Flesh Fruit",
          "count": 1
        },
        {
          "op": "note",
          "text": "决战板上每有 1 个噩梦果实，手动抽取 1 张随机基础资源。仍挂在树枝上的果实不计。"
        }
      ],
      "inputs": []
    }
  },
  "manhunter": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Revebrating Lantern",
          "count": 1
        },
        {
          "op": "roll",
          "sides": 10,
          "bonus": 0,
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 1,
              "steps": []
            },
            {
              "min": 2,
              "max": 10,
              "steps": [
                {
                  "op": "note",
                  "text": "造成致命一击的幸存者获得坚韧战斗技艺。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Hunter's Heart",
          "count": 1
        },
        {
          "op": "roll",
          "sides": 10,
          "bonus": 0,
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 1,
              "steps": []
            },
            {
              "min": 2,
              "max": 10,
              "steps": [
                {
                  "op": "note",
                  "text": "造成致命一击的幸存者获得「深渊虐待狂」战斗技艺。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "结算故事事件“战争的工具”，按事件中的实际选择获得奖励；可在下方指定拿牌。"
        }
      ],
      "inputs": []
    },
    "level-4": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Deathpact",
          "count": 1
        },
        {
          "op": "note",
          "text": "每名幸存者可以获得一项自选战斗技艺。其他传承效果见原图。"
        }
      ],
      "inputs": []
    }
  },
  "phoenix": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 5
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 7
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 9
        },
        {
          "op": "take",
          "name": "Phoenix Crest",
          "count": 1
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "golden-eyed-king-of-1000-years": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 9
        },
        {
          "op": "take",
          "name": "Phoenix Crest",
          "count": 1
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者获得 +1,000 疯狂值及「千战之王」秘密战斗技艺。"
        }
      ],
      "inputs": []
    }
  },
  "screaming-antelope": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 7
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "draw",
          "deck": "kingdom-death-monster-archive--core-vermin",
          "count": 2
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "mad-steed": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "draw",
          "deck": "kingdom-death-monster-archive--core-vermin",
          "count": 2
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        },
        {
          "op": "chosen",
          "key": "resource"
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者遭受「手臂肢解」严重损伤，获得「赤红之拳」秘密战斗技艺、+9 勇气和「冒险者之剑」稀有装备。请手动拿取该装备。"
        }
      ],
      "inputs": [
        {
          "key": "resource",
          "type": "card",
          "label": "选择额外的 1 张尖叫羚羊资源",
          "deck": "monster"
        }
      ]
    }
  },
  "slenderman": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "没有资源奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 2
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Black Skull",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "若营地尚无黑水研究，获得该发明。其他传承效果见规则原图。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "没有资源奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 2
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Black Skull",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "若营地尚无黑水研究，获得该发明。其他传承效果见规则原图。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": "level",
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 3,
              "steps": [],
              "label": "没有资源奖励。"
            },
            {
              "min": 4,
              "max": 6,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                }
              ]
            },
            {
              "min": 7,
              "max": 9,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 10,
              "max": 12,
              "steps": [
                {
                  "op": "take",
                  "name": "Dark Water",
                  "count": 2
                },
                {
                  "op": "take",
                  "name": "Iron",
                  "count": 1
                }
              ]
            },
            {
              "min": 13,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Black Skull",
                  "count": 1
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "若营地尚无黑水研究，获得该发明。其他传承效果见规则原图。"
        }
      ],
      "inputs": []
    }
  },
  "smog-singers": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "peace",
          "yes": [
            {
              "op": "note",
              "text": "若以「和睦」结束，照常获得狩猎经验和武器熟练度。以「和平曲」发明代替资源奖励，若已有该发明则无事发生。"
            }
          ],
          "no": [
            {
              "op": "draw",
              "deck": "basic",
              "count": 4
            },
            {
              "op": "draw",
              "deck": "monster",
              "count": 4
            },
            {
              "op": "note",
              "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
            }
          ]
        }
      ],
      "inputs": [
        {
          "key": "peace",
          "label": "本次是否以“和睦”结束？",
          "type": "boolean"
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "peace",
          "yes": [
            {
              "op": "note",
              "text": "若以「和睦」结束，照常获得狩猎经验和武器熟练度。以「和平曲」发明代替资源奖励，若已有该发明则无事发生。"
            }
          ],
          "no": [
            {
              "op": "draw",
              "deck": "basic",
              "count": 5
            },
            {
              "op": "draw",
              "deck": "monster",
              "count": 6
            },
            {
              "op": "note",
              "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
            }
          ]
        }
      ],
      "inputs": [
        {
          "key": "peace",
          "label": "本次是否以“和睦”结束？",
          "type": "boolean"
        }
      ]
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "if",
          "key": "peace",
          "yes": [
            {
              "op": "note",
              "text": "若以「和睦」结束，照常获得狩猎经验和武器熟练度。以「和平曲」发明代替资源奖励，若已有该发明则无事发生。"
            }
          ],
          "no": [
            {
              "op": "draw",
              "deck": "basic",
              "count": 6
            },
            {
              "op": "draw",
              "deck": "monster",
              "count": 8
            },
            {
              "op": "take",
              "name": "Black Lichen",
              "count": 1
            },
            {
              "op": "note",
              "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
            }
          ]
        }
      ],
      "inputs": [
        {
          "key": "peace",
          "label": "本次是否以“和睦”结束？",
          "type": "boolean"
        }
      ]
    }
  },
  "spidicules": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Silken Nervous System",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "sunstalker": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "take",
          "name": "Sunstones",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "take",
          "name": "1,000 Year Old Sunspot",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 7
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "3,000 Year Old Sunspot",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "the-great-devourer": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "结算大吞噬者的结局与游戏结束，没有普通逐日者资源奖励。"
        }
      ],
      "inputs": []
    }
  },
  "the-hand": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": 0,
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "随机一名幸存者遭受 1 次头部严重损伤。向营地库存加入 1 个废料。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Leather",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 5
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": 0,
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "随机一名幸存者遭受 1 次头部严重损伤。向营地库存加入 1 个废料。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Leather",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 5
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "roll",
          "sides": 10,
          "bonus": 0,
          "label": "奖励骰",
          "rows": [
            {
              "min": 1,
              "max": 4,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            },
            {
              "min": 5,
              "max": 8,
              "steps": [
                {
                  "op": "take",
                  "name": "Broken Lantern",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "note",
                  "text": "随机一名幸存者遭受 1 次头部严重损伤。向营地库存加入 1 个废料。"
                }
              ]
            },
            {
              "min": 9,
              "max": null,
              "steps": [
                {
                  "op": "take",
                  "name": "Leather",
                  "count": 1
                },
                {
                  "op": "take",
                  "name": "Skull",
                  "count": 1,
                  "deck": "basic"
                },
                {
                  "op": "draw",
                  "deck": "basic",
                  "count": 5
                },
                {
                  "op": "note",
                  "text": "营地 -1 人口。"
                }
              ]
            }
          ]
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "the-tyrant": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Dragon Vestments",
          "count": {
            "input": "chosen"
          }
        },
        {
          "op": "note",
          "text": "至多指定 2 名幸存者，每人获得龙纹法衣及「命中注定」失调。"
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者可选择获得「虹彩皮肤」或「神谕之眼」能力。"
        }
      ],
      "inputs": [
        {
          "key": "chosen",
          "label": "选择获得龙纹法衣的幸存者数量",
          "type": "number",
          "min": 0,
          "max": 2
        }
      ]
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "take",
          "name": "Celestial Spear",
          "count": 1
        },
        {
          "op": "note",
          "text": "每名获胜幸存者获得 1 个随机战斗技艺。"
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者可选择获得「虹彩皮肤」或「神谕之眼」能力。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "每名获胜幸存者获得 +1 勇气、+1 认知。其他发明选择见原图。"
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者可选择获得「虹彩皮肤」或「神谕之眼」能力。"
        }
      ],
      "inputs": []
    }
  },
  "watcher": {
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "note",
          "text": "所有活着的幸存者获得永久 +1 力量，然后结算“灯火熄灭”。无固定资源卡奖励。"
        }
      ],
      "inputs": []
    }
  },
  "white-lion-whitebox": {
    "young-lion": {
      "type": "manual",
      "note": "模组未提供 Young Lion 的专用胜利规则页。请按实体规则手动拿牌，不套用普通白狮等级 1 的奖励。"
    }
  },
  "white-gigalion": {
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 5
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 7
        },
        {
          "op": "take",
          "name": "Hooked Claw",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 6
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 9
        },
        {
          "op": "take",
          "name": "Hooked Claw",
          "count": 2
        },
        {
          "op": "take",
          "name": "Elder Cat Teeth",
          "count": 1
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    }
  },
  "white-lion": {
    "prologue": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "每名生还的幸存者记录第一次狩猎经验。随后创建营地。"
        }
      ],
      "inputs": []
    },
    "level-1": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 4
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-2": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 6
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "level-3": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Elder Cat Teeth",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        }
      ],
      "inputs": []
    },
    "beast-of-sorrow": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Elder Cat Teeth",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        },
        {
          "op": "take",
          "name": "Iron",
          "count": 1
        },
        {
          "op": "note",
          "text": "致命一击者获得一个随机战斗技艺。"
        }
      ],
      "inputs": []
    },
    "great-golden-cat": {
      "type": "automatic",
      "steps": [
        {
          "op": "draw",
          "deck": "basic",
          "count": 4
        },
        {
          "op": "draw",
          "deck": "monster",
          "count": 8
        },
        {
          "op": "take",
          "name": "Elder Cat Teeth",
          "count": 1
        },
        {
          "op": "note",
          "text": "首次击败奖励、狩猎经验、武器熟练度、发明及传承效果请按规则原图结算。"
        },
        {
          "op": "take",
          "name": "Iron",
          "count": 1
        },
        {
          "op": "take",
          "name": "Black Lichen",
          "count": 1
        },
        {
          "op": "note",
          "text": "造成致命一击的幸存者获得永久 +2 力量及「永恒之眼」「连击大师」战斗技艺。额外奖励按高清版发放黑色苔藓和铁。若使用模组版，请改为自选 1 张白狮资源。"
        }
      ],
      "inputs": []
    }
  }
};
