const readline = require('readline')
const fs = require('fs')

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})


function run() {


    const data = fs.readFileSync('catalog.json', 'utf-8')
    const parseData = JSON.parse(data)

    let city = ''
    let price = 0
    let prod = null
    let resPrice = 0
    let step = 'city'


    rl.on('line', (inputText) => {
        if (step == 'city') {
            const existsS = parseData.some(item => {
                return Object.keys(item.price).includes(inputText)
            })
            if (existsS) {
                city = inputText
                console.log(`Доступные товары для города ${city}: `)
                parseData.forEach(item => {
                    console.log(`${item.name}, стоимость: ${item.price[inputText]}`)
                })
                step = 'item'
            }
            else {
                console.log('Вы ввели название неправильно, или выбранного города нет в списке.')
            }
        }
        else if (step == 'item') {
            const existsP = parseData.some(item => {
                return item.name == inputText
            })
            if (existsP) {
                const product = parseData.find(item =>
                    item.name == inputText
                )
                price = product.price[city]
                prod = product
                resPrice = price
                console.log(`Ваш заказ:\nГород: ${city}\nТовар: ${product.name}\nЦена: ${price}`)
                console.log('Оформить заказ?\nВведите y/n.')
                step = 'offer'
            }
            else {
                console.log('Вы ввели название неправильно, или выбранного товара нет в списке.')
            }
        } else if (step == 'offer') {
            if (inputText == 'n') {
                const sameCategory = parseData.filter(item =>
                    item.category === prod.category
                )

                let cheapest = sameCategory[0]

                for (const item of sameCategory) {

                    if (
                        item.price[city] <
                        cheapest.price[city]
                    ) {
                        cheapest = item
                    }
                }
                resPrice = cheapest.price[city] == price ? price * 0.95 : cheapest.price[city]
                prod = cheapest
                if (cheapest.price[city] != price) {
                    console.log(`Возможно, вас заинтересует другой товар из той же категории: ${cheapest.name}, стоимость: ${resPrice}.`)
                } else {
                    console.log(`Предлагаем скидку, стоимость с ней составляет ${resPrice}.`)
                }
                console.log('Хотите оформить заказ? Введите y/n.')
                step = 'decision'
            }
            else if (inputText == 'y') {
                console.log('Заказ оформлен!')
                rl.close()
            } else {
                console.log('Введите y/n.')
            }
        } else if (step == 'decision') {
            if (inputText == 'n') {
                console.log('Заказ не оформлен')
                prod = null
                rl.close()
            } else if (inputText == 'y') {
                console.log('Заказ оформлен!')
                rl.close()
            } else {
                console.log('Введите y/n.')
            }
        }
    })


    rl.on('close', () => {
        if (prod) {
            const order = {
                "city": city,
                "price": resPrice,
                "name": prod.name,
                "category": prod.category

            }
            let orders = []

            if (fs.existsSync('orders.json')) {
                const ordersData = fs.readFileSync('orders.json', 'utf-8')
                orders = JSON.parse(ordersData)
            }
            orders.push(order)

            fs.writeFileSync('orders.json', JSON.stringify(orders, null, 4))
        } else return
    }
    )
}

run()