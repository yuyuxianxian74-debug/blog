// Short, editable manuscripts for the writing-room sheets.
export const paperNotes = [
  {
    title: 'Between Code & Life', label: 'A PERSONAL NOTE',
    lines: ['记录代码，也记录生活。', '', 'A little space for thoughts,', 'experiments and discoveries.', '', 'Some questions take time.', 'Keep a page for them.'],
    signature: 'Still writing.'
  },
  {
    title: 'Java & Backend', label: 'DEVELOPMENT NOTES',
    lines: ['从一次请求开始。', '', 'Request -> Controller', '        -> Service', '        -> Repository', '', 'Small steps. Clear boundaries.'],
    signature: 'Read. Build. Understand.'
  },
  {
    title: 'Software Testing', label: 'NOTES FROM THE LAB',
    lines: ['答案藏在边界里。', '', 'def test_first_step():', '    result = try_again()', '    assert result is not None', '', 'Observe. Question. Verify.'],
    signature: 'One case at a time.'
  },
  {
    title: 'AI Agent', label: 'AN OPEN EXPERIMENT',
    lines: ['把好奇心变成一次实验。', '', 'Observe -> Think -> Act', '', 'Tools / Memory / Evaluation', 'Ask a better question.', 'Leave room for discovery.'],
    signature: 'Work in progress.'
  },
  {
    title: 'Learning Diary', label: 'FROM THE WRITING DESK',
    lines: ['不必每一页都有答案。', '', 'Today I learned something', 'small, and wrote it down.', '', 'The unfinished pages matter.', 'So does beginning again.'],
    signature: 'To be continued.'
  },
  {
    title: 'Notes to Myself', label: 'COLLECTED FRAGMENTS',
    lines: ['有些想法，值得被留下。', '', 'Make something useful.', 'Notice the quiet details.', '', 'Less hurry. More attention.', 'Let the next page unfold.'],
    signature: 'Yours, from the desk.'
  }
]

export function createPaperTextures(THREE, anisotropy) {
  return paperNotes.map((note, index) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 768
    const ctx = canvas.getContext('2d')
    // The material supplies the cream tint; the texture supplies printed ink.
    ctx.fillStyle = '#fffdf7'
    ctx.fillRect(0, 0, 768, 768)
    const mono = '"Courier New", "SimSun", serif'
    ctx.fillStyle = '#797269'
    ctx.font = `18px ${mono}`
    ctx.fillText(note.label, 76, 80)
    ctx.textAlign = 'right'
    ctx.fillText(String(index + 1).padStart(2, '0'), 692, 80)
    ctx.textAlign = 'left'
    ctx.fillStyle = '#38332d'
    ctx.font = `bold 38px ${mono}`
    ctx.fillText(note.title, 76, 150)
    ctx.strokeStyle = '#aaa094'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(76, 179)
    ctx.lineTo(692, 179)
    ctx.stroke()
    ctx.font = `27px ${mono}`
    note.lines.forEach((line, row) => ctx.fillText(line, 76, 235 + row * 43))
    ctx.fillStyle = '#696158'
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif'
    ctx.fillText(note.signature, 76, 610)
    ctx.font = `17px ${mono}`
    ctx.fillText('YU / FIELD NOTES                         2026', 76, 700)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(4, anisotropy)
    texture.name = `Manuscript-${index + 1}`
    return texture
  })
}
