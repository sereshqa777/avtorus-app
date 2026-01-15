import * as React from 'react'
import { HeroSlider } from '../components/HeroSlider'
import { AboutCompanyBlock } from '../components/AboutCompanyBlock'
import { SpecialOffersSection } from '../components/SpecialOffersSection'
import { TestDriveAccordionSection } from '../components/TestDriveAccordionSection'
import { ContactsMapSection } from '../components/ContactsMapSection'
export function HomePage() {
    const slides = [
        {
            id: 's1',
            imageUrl:
                'https://optim.tildacdn.pub/tild3836-3366-4439-b530-346230353630/-/format/webp/71da4f1a-0687-4e27-a.jpg.webp',
            subtitle: 'Салон тюнинга автомобилей',
            title: 'Премиальный стиль и уверенность на дороге',
            ctaLabel: 'Забронировать',
        },
        {
            id: 's2',
            imageUrl:
                'https://optim.tildacdn.pub/tild6431-3861-4438-a232-323237346363/-/format/webp/ec6de5c0-b3ec-43c1-a.jpg.webp',
            subtitle: 'Специальные предложения',
            title: 'Выгодные условия на новые и подержанные авто',
            ctaLabel: 'Получить предложение',
        },
        {
            id: 's3',
            imageUrl:
                'https://optim.tildacdn.pub/tild6463-3537-4431-b062-346339366536/-/format/webp/49ec4ff4-ec3b-47aa-9.jpg.webp',
            subtitle: 'Тест-драйв',
            title: 'Оцените динамику, комфорт и безопасность',
            ctaLabel: 'Записаться на тест-драйв',
        },
    ]

    return (
        <>
            <HeroSlider slides={slides} />
            <AboutCompanyBlock
                imgMain="/images/3.webp"
                imgTop="/images/2.webp"
                imgBottom="/images/1.webp"
            />
            <SpecialOffersSection
                offers={[
                    {
                        id: 'new',
                        image: '/images/4.webp',
                        title: 'Выгодные цены на новые\nавтомобили',
                        desc: 'Большой выбор моделей по сниженным ценам.',
                        onClick: () => console.log('new'),
                    },
                    {
                        id: 'used',
                        image: '/images/5.webp',
                        title: 'Акции на подержанные\nавтомобили',
                        desc: 'Специальные предложения на автомобили с пробегом.',
                        onClick: () => console.log('used'),
                    },
                    {
                        id: 'credit',
                        image: '/images/6.webp',
                        title: 'Кредитные программы',
                        desc: 'Выгодные условия кредитования для покупки автомобиля.',
                        onClick: () => console.log('credit'),
                    },
                    {
                        id: 'tradein',
                        image: '/images/7.webp',
                        title: 'Trade-in',
                        desc: 'Обменяйте ваш старый автомобиль на новый с выгодой.',
                        onClick: () => console.log('tradein'),
                    },
                ]}
            />
            <TestDriveAccordionSection
                items={[
                    {
                        id: 'move',
                        title: 'Испытайте автомобиль в движении',
                        body: 'Получите возможность оценить управляемость и динамику автомобиля на дороге.',
                    },
                    {
                        id: 'comfort',
                        title: 'Проверьте комфорт',
                        body: 'Ощутите удобство сидений, простор салона и другие особенности автомобиля в реальных условиях.',
                    },
                    {
                        id: 'diff',
                        title: 'Почувствуйте разницу',
                        body: 'Сравните характеристики нашего автомобиля с другими моделями на личном опыте.',
                    },
                    {
                        id: 'safe',
                        title: 'Оцените безопасность',
                        body: 'Убедитесь в надёжности систем безопасности автомобиля во время поездки.',
                    },
                    {
                        id: 'full',
                        title: 'Получите полное представление',
                        body: 'С помощью тест-драйва вы сможете лучше понять, подходит ли вам этот автомобиль.',
                    },
                    {
                        id: 'drive',
                        title: 'Управляйте автомобилем',
                        body: 'Оцените обзорность, поведение на трассе и в городе, парковку и манёвры.',
                    },
                ]}
            />
            <ContactsMapSection
                phone="+7 (495) 123-45-67"
                email="info@autoruss.ru"
                address="г. Москва, ул. Примерная, 1"
                mapIframeSrc="https://yandex.ru/map-widget/v1/?ll=37.617635%2C55.755814&z=11&l=map"
            />
        </>
    )
}
