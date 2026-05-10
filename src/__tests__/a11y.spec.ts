import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import axe from 'axe-core'
import EmptyFlowState from '../components/EmptyFlowState.vue'
import FlowEndDisplay from '../components/FlowEndDisplay.vue'

async function runAxe(element: Element) {
  const results = await axe.run(element)
  return results.violations
}

describe('a11y', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('EmptyFlowState has no a11y violations', async () => {
    const wrapper = mount(EmptyFlowState, { attachTo: document.body })
    const violations = await runAxe(wrapper.element)
    expect(violations).toHaveLength(0)
    wrapper.unmount()
  })

  it('FlowEndDisplay has no a11y violations', async () => {
    const wrapper = mount(FlowEndDisplay, {
      props: { endText: 'The End' },
      attachTo: document.body,
    })
    const violations = await runAxe(wrapper.element)
    expect(violations).toHaveLength(0)
    wrapper.unmount()
  })
})
