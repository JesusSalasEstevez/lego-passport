import { PassportCover } from '../cover/PassportCover'
import { BlankPage } from '../page/BlankPage'
import { STAMPS } from '../stamps/catalog'
import { layoutStamps } from '../stamps/layoutStamps'
import { StampedPage } from '../stamps/StampedPage'
import { BookControls } from './BookControls'
import { Leaf } from './Leaf'
import { useBook } from './useBook'
import { useLeafAnimation } from './useLeafAnimation'

/** Hojas interiores, sin contar la portada. */
const PAGE_LEAVES = 8
const LEAF_COUNT = PAGE_LEAVES + 1

/**
 * Numeración de páginas: la 1 es el interior de la portada; después, la hoja `i`
 * lleva la página 2i en el anverso (derecha) y la 2i + 1 en el reverso (izquierda).
 */
const STAMPS_BY_PAGE = layoutStamps(STAMPS, 2, PAGE_LEAVES * 2 + 1)

/** Interior de las tapas: papel blanco con un filo rojo alrededor. */
function InsideCover({ side }: { side: 'left' | 'right' }) {
  const shape = side === 'left' ? 'rounded-l-[5%] pr-0' : 'rounded-r-[5%] pl-0'

  return (
    <div className={`h-full w-full bg-passport p-1 ${shape}`}>
      <BlankPage side={side} />
    </div>
  )
}

export function Book() {
  const { turned, isOpen, open, close, next, previous } = useBook(LEAF_COUNT)
  const { book, leaves } = useLeafAnimation(turned)

  return (
    <>
      {/* Al abrirse se desplaza para centrar el lomo; useLeafAnimation lo mueve con la portada */}
      <div ref={book} className="book relative">
        {/* Contraportada */}
        <div className="absolute inset-0 rounded-r-[5%] shadow-2xl shadow-black/50">
          <InsideCover side="right" />
        </div>

        {/* Contexto de apilado propio: el z-index de las hojas no compite con los botones */}
        <div className="absolute inset-0 isolate">
          {Array.from({ length: LEAF_COUNT }, (_, index) => (
            <Leaf
              key={index}
              ref={(element) => {
                leaves.current[index] = element
              }}
              front={
                index === 0 ? (
                  <PassportCover />
                ) : (
                  <StampedPage side="right" stamps={STAMPS_BY_PAGE.get(index * 2)} />
                )
              }
              back={
                index === 0 ? (
                  <InsideCover side="left" />
                ) : (
                  <StampedPage side="left" stamps={STAMPS_BY_PAGE.get(index * 2 + 1)} />
                )
              }
            />
          ))}
        </div>

        {/* Zonas de clic, por encima de las hojas */}
        {isOpen ? (
          <>
            <button
              type="button"
              aria-label="Pasar a la página anterior"
              onClick={previous}
              className="absolute inset-y-0 right-full z-20 w-full cursor-pointer"
            />
            <button
              type="button"
              aria-label="Pasar a la página siguiente"
              onClick={next}
              className="absolute inset-0 z-20 cursor-pointer"
            />
          </>
        ) : (
          <button
            type="button"
            aria-label="Abrir pasaporte"
            onClick={open}
            className="absolute inset-0 z-20 cursor-pointer rounded-r-[5%]"
          />
        )}
      </div>

      <BookControls
        visible={isOpen}
        canGoNext={turned < LEAF_COUNT}
        onPrevious={previous}
        onNext={next}
        onClose={close}
      />
    </>
  )
}
