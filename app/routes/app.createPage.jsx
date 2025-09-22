import {
    Box,
    Card,
    Layout,
    Link,
    List,
    Page,
    Text,
    BlockStack, TextField,
    Button, Banner,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useState, useCallback, useEffect } from 'react';
import { authenticate } from "../shopify.server";
import { useParams, useLoaderData, Form, useActionData, useFetcher } from "@remix-run/react";



export const action = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const formData = await request.formData();
    const PageTitle = formData.get("title");
    const PageBody = formData.get("body");

    const fullPAge =`   <div>

  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background: #fefefe;
    }

    .step-indicator {
      text-align: center;
      font-weight: bold;
      margin-bottom: 20px;
      font-size: 20px;
      color: #e91e63;
    }

    .product-list {
      display: flex;
      justify-content: space-around;
      flex-wrap: wrap;
      margin: 20px 0;
    }

    .card {
      border: 1px solid #ccc;
      width: 200px;
      padding: 10px;
      margin: 10px;
      text-align: center;
      background: #fff;
    }

    .card img {
      width: 100%;
      height: auto;
      border-radius: 5px;
    }

    .sold-out {
      color: red;
      font-weight: bold;
    }

    .selection-summary {
      margin-top: 30px;
      padding: 20px;
      border-top: 1px solid #ccc;
      text-align: center;
    }

    #selectedItems {
      display: flex;
      justify-content: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    #nextBtn,
    #backBtn {
      padding: 10px 20px;
      background: #e91e63;
      color: #fff;
      border: none;
      cursor: pointer;
      margin: 10px;
    }

    input,
    textarea {
      width: 100%;
      padding: 8px;
      margin-top: 5px;
    }

    label {
      font-weight: bold;
    }

    .form-field {
      margin-bottom: 20px;
    }

    .form-container {
      max-width: 400px;
      margin: 0 auto;
    }

    #AddToCartBtn {
      padding: 10px 20px;
      background: #3052e9;
      color: #fff;
      border: none;
      cursor: pointer;
      margin: 10px;
      visibility: hidden;
    }
  </style>
  <div class="step-indicator" id="stepTitle"></div>
  <div id="stepContainer"></div>

  <div class="selection-summary">
    <h3>Selected Items</h3>
    <div id="selectedItems"></div>
    <p>Sub Total: $ <span id="totalPrice">0.00</span></p>
    <div>

      <p> Discount : <strong id="descountApply"> 0 </strong>% Total price : $ <strong id="afterDescountTotelPrice">0.00
        </strong> </p>
      <button id="backBtn" onclick="goBack()">← Back</button>
      <button id="nextBtn" onclick="goNext()">Next →</button>
      <Button id="AddToCartBtn" onclick="addToCArt()"> Add to cart </Button>

    </div>
    <div id="descountSection"> </div>
  </div>

  <script type="text/javascript" async>

    //   const steps = ${PageBody};

    // ----------------------------------------------------------------------------

     const steps = [{"type":"products","title":"ff1","items":[{"id":50339726590242,"name":"second-p","description":"Creative, artistic","price":12,"image":"https://cdn.shopify.com/s/files/1/0964/7793/7954/files/51o72RtIbRL.webp?v=1758090140","productVarientId":"gid://shopify/ProductVariant/50339726590242","productId":"gid://shopify/Product/9854648582434","descountPresentage":"20"},{"id":50339727048994,"name":"third-p","description":"Creative, artistic","price":600,"image":"https://cdn.shopify.com/s/files/1/0964/7793/7954/files/f6a4cdd8-d6b1-4ad2-9f74-7594c4ddb7a81721644493724HELLCATWomenPrintedExtendedSleevesCutOutsT-shirt1.webp?v=1758090219","productVarientId":"gid://shopify/ProductVariant/50339727048994","productId":"gid://shopify/Product/9854649041186","descountPresentage":"20"}]},{"type":"products","title":"sss2","items":[{"id":50339740582178,"name":"fourth-pro","description":"Creative, artistic","price":35,"image":"https://cdn.shopify.com/s/files/1/0964/7793/7954/files/love-baby-airplain-ride-on-toy-for-kids-_1.webp?v=1758091332","productVarientId":"gid://shopify/ProductVariant/50339740582178","productId":"gid://shopify/Product/9854653038882","descountPresentage":"20"},{"id":50339719282978,"name":"first-p","description":"Creative, artistic","price":20,"image":"https://cdn.shopify.com/s/files/1/0964/7793/7954/files/4M6A6955.webp?v=1758089910","productVarientId":"gid://shopify/ProductVariant/50339719282978","productId":"gid://shopify/Product/9854646747426","descountPresentage":"20"}]}];



    const descountType = "Total Quantity";
    const descountArry = [
      {
        min: 1,
        dsp: 5
      },
      {
        min: 3,
        dsp: 15
      },
      {
        min: 7,
        dsp: 30
      }
      ,
      {
        min: 5,
        dsp: 25
      }
    ]



    // ----------------------------------------------------------------------------------------


    let currentStep = 0;
    let selectedItems = [];
    let formValues = {};
    let totalAmountPrice = 0;


    function renderStep() {
      const step = steps[currentStep];
      document.getElementById("stepTitle").innerText = step.title;


      const container = document.getElementById("stepContainer");
      container.innerHTML = "";

      if (step.type === "products") {
        const list = document.createElement("div");
        list.className = "product-list";

        step.items.forEach(product => {
          const card = document.createElement("div");
          card.className = "card";

          card.innerHTML =
            "<img src='" + product.image + "' />" +
            "<h4>" + product.name + "</h4>" +
            "<p>" + product.description + "</p>" +
            "<p>$" + product.price.toFixed(2) + "</p>"
            + "<button onclick='minusToSelection(" + product.id + ")'>Minus</button>"
            + "<button onclick='addToSelection(" + product.id + ")'>Add</button>"

            ;



          list.appendChild(card);
        });


        container.appendChild(list);
      }

      if (step.type === "form") {
        const form = document.createElement("div");
        form.className = "form-container";

        step.fields.forEach(field => {
          const wrapper = document.createElement("div");
          wrapper.className = "form-field";

          let fieldHTML = "<label>" + field.label + "</label><br />";

          if (field.type === "textarea") {
            fieldHTML +=
              "<textarea name='" + field.name + "' placeholder='" + field.placeholder + "'>" +
              (formValues[field.name] || "") +
              "</textarea>";
          } else {
            fieldHTML +=
              "<input type='text' name='" + field.name + " placeholder='" + field.placeholder + "' value='" +
              (formValues[field.name] || "") +
              "' />";
          }

          wrapper.innerHTML = fieldHTML;
          form.appendChild(wrapper);
        });


        // Save inputs on change
        form.querySelectorAll("input, textarea").forEach(input => {
          input.addEventListener("input", (e) => {
            formValues[e.target.name] = e.target.value;
          });
        });

        container.appendChild(form);
      }

      renderSelection();
    }

    function addToSelection(id) {
      const step = steps[currentStep];
      const product = step.items.find(p => p.id === id);
      const existing = selectedItems.find(item => item.id === id);

      if (existing) {
        existing.quantity += 1;
      } else {
        selectedItems.push({ ...product, quantity: 1 });
      }

      renderSelection();
      addDescount();

    }


    function minusToSelection(id) {
      const step = steps[currentStep];
      const product = step.items.find(p => p.id === id);
      const existing = selectedItems.find(item => item.id === id);

      if (existing) {
        if (existing.quantity > 1) {

          existing.quantity -= 1;
        }
      }
      // else {
      //   selectedItems.push({ ...product, quantity: 1 });
      // }

      renderSelection();
      addDescount();

    }






    function removeFromSelection(id) {
      selectedItems = selectedItems.filter(item => item.id !== id);
      renderSelection();
      addDescount();
    }

    function renderSelection() {
      const container = document.getElementById("selectedItems");
      const totalPriceElem = document.getElementById("totalPrice");

      container.innerHTML = "";
      let total = 0;

      selectedItems.forEach(item => {
        total += item.price * item.quantity;
        totalAmountPrice = total;
        const div = document.createElement("div");
        div.innerHTML =
          "<div>" +
          "<strong>" + item.name + "</strong> x" + item.quantity +
          "<button onclick='removeFromSelection(" + item.id + ")'>x</button>" +
          "</div>";

        container.appendChild(div);
      });

      totalPriceElem.textContent = total.toFixed(2);
    }

    function goNext() {
      if (currentStep < steps.length - 1) {
        currentStep++;
        renderStep();
      } else {
        document.getElementById('AddToCartBtn').style.visibility = 'visible';
      }
    }

    function goBack() {
      if (currentStep > 0) {
        currentStep--;
        renderStep();
      }
    }

    function addToCArt() {
      addDescount();


      // return console.log(selectedItems, formValues);
      if (selectedItems.length == 0) { return alert('please select products') }
      const sentItems = JSON.stringify([{"item":selectedItems},{"discountPercent":7}])

      let formData = {
        'items': [{
          'id': selectedItems[0].id,
          'quantity': 1,
          properties: { "_EngravingText": sentItems, "to": "This from bunndel" }

        }]
      };
      const shopUrl = window.Shopify.routes.root;

      fetch(window.Shopify.routes.root + 'cart/add.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })
        .then(response => {
          //  return response.json();
          window.location.href = 'https://newdav.myshopify.com/cart';
          // response.json()
        }).catch((error) => {
          console.error('Error:', error);
        });


    }




    function addDescount() {
      const quantityArry = selectedItems.map((item) => {
        return item.quantity
      })
      const sum = quantityArry.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

 
      console.log("sum", sum);
      // console.log("quantityArry", quantityArry)

      descountArry.sort((a, b) => a.min - b.min);
      let discount = 0;

      if (descountType == 'Total Quantity') {
        for (let i = 0; i < descountArry.length; i++) {
          if (sum >= descountArry[i].min) {
            discount = descountArry[i].dsp;
          }
        }
      }

      if (descountType == 'Total Amount') {
        for (let i = 0; i < descountArry.length; i++) {
          if (totalAmountPrice >= descountArry[i].min) {
            discount = descountArry[i].dsp;
          }
        }
      }


      const descountApply = document.getElementById("descountApply");
      descountApply.innerHTML = discount;

      const afterDescountTotelPrice = document.getElementById("afterDescountTotelPrice");
      afterDescountTotelPrice.innerHTML = totalAmountPrice - totalAmountPrice * discount / 100;

      console.log("Discount applied:", discount, "%");
      console.log('totalAmountPrice', totalAmountPrice);
    }



    // Initial render
    renderStep();


    const descountSection = document.getElementById("descountSection");
    descountSection.innerHTML = "<p> Discount types : - " + descountType + "</P>";
    if (descountType == 'Total Amount') {
      descountArry.map((descount) => {
        descountSection.innerHTML += " <p> Total Amount :-  " + descount.min + " Discount :- " + descount.dsp + "% </p>"
      })
    }

    if (descountType == 'Total Quantity') {
      descountArry.map((descount) => {
        descountSection.innerHTML += " <p> Total  Quantity :-  " + descount.min + " Discount :- " + descount.dsp + "% </p>"
      })
    }





  </script>
</div>`;

    const response = await admin.graphql(
        `#graphql
                mutation CreatePage($page: PageCreateInput!) {
            pageCreate(page: $page) {
                page {
                id
                title
                handle
                }
                userErrors {
                code
                field
                message
                }
            }
            }`,
        {
            variables: {
                page: {
                    title: PageTitle,
                    body: fullPAge,
                    isPublished: true,
                    templateSuffix: "custom"
                },
            },
        },

    );
    const responseJson = await response.json();



    return { PageTitle: PageTitle, PageBody: PageTitle, responseJson: responseJson };
};

export const loader = async ({ request }) => {
    //   await authenticate.admin(request);
    const { session } = await authenticate.admin(request);

    const mydata = "dfasda saty";
    return { mydata: mydata, session: session };
};


export default function CreatePage() {
    const { mydata, session } = useLoaderData();
    console.log(mydata);
    console.log("session", session);
    const fetcher = useFetcher();
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [createdPAgeHendel, setCreatedPAgeHendel] = useState('');
    const [pageCreated,setPageCreated] = useState(false);

    const handleChangePagetitle = useCallback(
        (newValue) => setTitle(newValue),
        [],
    );
    const handleChangePageBody = useCallback(
        (newValue) => setBody(newValue),
        [],
    );


     const dataS =[
        {
          type: 'products',
          title: 'Step 1: Choose Eco-friendly Case',
          items: [
            { id: 1, name: "Art Bottle dddd", description: "Creative, artistic", price: 19, image: "https://assets.myntassets.com/w_412,q_30,dpr_3,fl_progressive,f_webp/assets/images/30313117/2024/7/22/f6a4cdd8-d6b1-4ad2-9f74-7594c4ddb7a81721644493724HELLCATWomenPrintedExtendedSleevesCutOutsT-shirt1.jpg", soldOut: true },
            { id: 2, name: "Cocktail Dress", description: "Vibrant floral", price: 80, image: "https://via.placeholder.com/200x250?text=Cocktail+Dress" },
            { id: 3, name: "Crimson Sunset", description: "Warm & sensual", price: 90, image: "https://via.placeholder.com/200x250?text=Crimson+Sunset" },
            { id: 4, name: "Gentle Touch", description: "Soft & elegant", price: 80, image: "https://via.placeholder.com/200x250?text=Gentle+Touch" }
          ]
        },
        {
          type: 'products',
          title: 'Step 2: Choose Fragrance',
          items: [
            { id: 5, name: "Lavender Bliss", description: "Relaxing", price: 25, image: "https://via.placeholder.com/200x250?text=Lavender+Bliss" },
            { id: 6, name: "Citrus Pop", description: "Fresh citrus", price: 30, image: "https://via.placeholder.com/200x250?text=Citrus+Pop" },
            { id: 7, name: "Ocean Mist", description: "Sea breeze", price: 28, image: "https://via.placeholder.com/200x250?text=Ocean+Mist" }
          ]
        },
        {
          type: 'products',
          title: 'Step 3: Choose Box Wrapping',
          items: [
            { id: 8, name: "Golden Wrap", description: "Luxury gold", price: 10, image: "https://via.placeholder.com/200x250?text=Golden+Wrap" },
            { id: 9, name: "Eco Kraft", description: "Natural look", price: 5, image: "https://via.placeholder.com/200x250?text=Eco+Kraft" }
          ]
        },
        {
          type: 'products',
          title: 'Step 4: Choose a Card',
          items: [
            { id: 10, name: "Jane Eyre", description: "Romantic", price: 5, image: "https://via.placeholder.com/200x250?text=Jane+Eyre" },
            { id: 11, name: "Merry Christmas", description: "Festive card", price: 10, image: "https://via.placeholder.com/200x250?text=Merry+Christmas" }
          ]
        },
        {
          type: 'form',
          title: 'Step 5: Personalize Message',
          fields: [
            { label: "From", placeholder: "Enter the sender’s name", name: "from" },
            { label: "To", placeholder: "Enter the recipient’s name", name: "to" },
            { label: "Gift message", placeholder: "Write your message", name: "message", type: "textarea" }
          ]
        }
      ];

    const createPageFun = () => {
        console.log(title, body)
        const formData = new FormData();
        formData.append("title", title);
        formData.append("body", JSON.stringify(dataS));
        fetcher.submit(formData, { method: "post", encType: "multipart/form-data" });
    }

    useEffect(() => {
        if (fetcher?.data) {
            console.log(fetcher.data)
            setTitle('');
            setBody('');
            setCreatedPAgeHendel(fetcher?.data?.responseJson.data.pageCreate.page.handle)
            setPageCreated(true);
            console.log("handel" , fetcher?.data?.responseJson.data.pageCreate.page.handle)
        }
    }, [fetcher?.data]);



    return (
        <Page>
            <TitleBar title="Additional page" />
            <Layout>
                <Layout.Section>
                    <div >
                        <p style={{ textAlign: "end", marginBottom: "20px" }}>
                            <Link url="/app/allCreatedPages" removeUnderline> <Button variant="primary">
                                All Pages List
                            </Button>
                            </Link>
                        </p>
                    </div>
                    <Card>

                        <BlockStack gap="300">
                            <TextField
                                label="Page title"
                                value={title}
                                onChange={handleChangePagetitle}
                                autoComplete="off"

                            />
                            <TextField
                                label="Page body"
                                value={body}
                                onChange={handleChangePageBody}
                                multiline={4}
                                autoComplete="off"
                            />

                            <Button variant="primary" onClick={createPageFun}> Create page</Button>
                        </BlockStack>
                    </Card>
                </Layout.Section>
                <Layout.Section variant="oneThird">
                    <Card>
                        <BlockStack gap="200">

                            <Banner>
                                Your store link - {"  "}
                                <Link url={`https://${session.shop}`} target="blank">Go to Store</Link>
                            </Banner>

                        </BlockStack>
                    </Card>
                    <br/>
                    {pageCreated?
                      <Card>
                        <BlockStack gap="200">

                            <Banner>
                                Your crated page store link - {"  "}
                                <Link url={`https://${session.shop}/pages/${createdPAgeHendel}`} target="blank">Go to Store new page</Link>
                            </Banner>

                        </BlockStack>
                    </Card>
                     :null} 



                    
                </Layout.Section>
            </Layout>
        </Page>
    );
}


