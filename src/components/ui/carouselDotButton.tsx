'use client'
import React, {
    ComponentPropsWithRef,
    useCallback,
    useEffect,
    useState
  } from 'react'
  type UseDotButtonType = {
    selectedIndex: number
    scrollSnaps: number[]
    // eslint-disable-next-line no-unused-vars
    onDotButtonClick: (index: number) => void
  }
  
  export const useDotButton = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    emblaApi: any | undefined
  ): UseDotButtonType => {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [scrollSnaps, setScrollSnaps] = useState<number[]>([])
  
    const onDotButtonClick = useCallback(
      (index: number) => {
        if (!emblaApi) return
        emblaApi.scrollTo(index)
      },
      [emblaApi]
    )
  
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onInit = useCallback((emblaApi: any) => {
      setScrollSnaps(emblaApi.scrollSnapList())
    }, [])
  
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onSelect = useCallback((emblaApi: any) => {
      setSelectedIndex(emblaApi.selectedScrollSnap())
    }, [])
  
    useEffect(() => {
      if (!emblaApi) return
  
      onInit(emblaApi)
      onSelect(emblaApi)
      emblaApi.on('reInit', onInit).on('reInit', onSelect).on('select', onSelect)
    }, [emblaApi, onInit, onSelect])
  
    return {
      selectedIndex,
      scrollSnaps,
      onDotButtonClick
    }
  }
  
  type PropType = ComponentPropsWithRef<'button'>
  
  export const DotButton: React.FC<PropType> = (props) => {
    const { children, ...restProps } = props
  
    return (
      <button type="button" {...restProps}>
        {children}
      </button>
    )
  }
  