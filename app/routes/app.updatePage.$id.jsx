import { useLoaderData, Form, redirect, useNavigate, useFetcher } from "@remix-run/react";
import { Page, Layout, Card, TextField, ButtonGroup, Button, Text, Link, Select } from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
// import { authenticate } from "../../../shopify.server";
import { authenticate } from "../shopify.server";
import { useState, useCallback, useEffect, useRef } from "react";

import { SaveBar } from '@shopify/app-bridge-react';


// ----------- LOADER (Fetch single page data)
export const loader = async ({ request, params }) => {
  const { admin } = await authenticate.admin(request);
  const pageId = `gid://shopify/Page/${params.id}`;

  const response = await admin.graphql(`
    query {
      page(id: "${pageId}") {
        id
        title
        handle
        body
      }
    }
  `);

  const json = await response.json();
  const page = json.data.page;

  // products get 

  let variables = { first: 10 };
  const productResponse = await admin.graphql(`
    query getProducts($first: Int) {
      products(first: $first) {
        pageInfo {
            hasPreviousPage
            hasNextPage
            startCursor
            endCursor
        }
        edges {
          cursor
          node {
            id
            title
            handle
            status
            totalInventory
            images(first:3){
            nodes{
            url
            }
            }
            variants(first:3){
            nodes{
            id
            title
            price
            }
            }
            onlineStoreUrl
            onlineStorePreviewUrl
            
          }
        }
      }
    }
  `, { variables });

  const jsonData = await productResponse.json();
  const products = jsonData.data.products;

  return { page, products };
};

// ----------- ACTION (Update page data)
export const action = async ({ request, params }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const title = formData.get("title");
  const handle = formData.get("handle");
  const PageBody = formData.get("body");
  const discountTypeSent = formData.get("discountType");
  const discountAddedArrySent = formData.get("discountAddedArry");
  const id = `gid://shopify/Page/${params.id}`;

  const fullPAge =
    `  <div>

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

      const steps = ${PageBody};

    // ----------------------------------------------------------------------------

  

    const descountType = "${discountTypeSent}";
    const descountArry = ${discountAddedArrySent};
    let sentDiscountPercent = 0;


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
              "<input type='text' name='" + field.name + "' placeholder='" + field.placeholder + "' value='" +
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


      console.log(selectedItems, formValues);
      if (selectedItems.length == 0) { return alert('please select products') }
      // const sentItems = JSON.stringify(selectedItems)
      const sentItems = JSON.stringify([{ "item": selectedItems }, { "discountPercent": sentDiscountPercent }])
      console.log("sentItems", sentItems)

      let formData = {
        'items': [{
          'id': selectedItems[0].id,
          'quantity': 1,
          properties: { "_EngravingText": sentItems,...formValues }

        }]
          , "attributes": {...formValues }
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
      sentDiscountPercent = discount;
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
</div>`


  const response = await admin.graphql(
    `#graphql
                mutation UpdatePage($id: ID!, $page: PageUpdateInput!) {
                pageUpdate(id: $id, page: $page) {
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
        id: id,
        "page": {
          "title": title,
          "handle": handle,
          "body": fullPAge
        }
      },
    }
  );

  const result = await response.json();
  if (result.data.pageUpdate.userErrors.length) {
    return { errors: result.data.pageUpdate.userErrors };
  }

  return redirect("/app/allCreatedPages"); // Redirect back to listing page
};

// ----------- COMPONENT
export default function EditPage() {
  const { page, products } = useLoaderData();
  const fetcher = useFetcher();
  const navigate = useNavigate();

  const [title, setTitle] = useState(page.title);
  const [handle, setHandle] = useState(page.handle);
  const [mainPageObj, setMainPageObj] = useState([]);
  const [body, setBody] = useState("");
  // const [body, setBody] = useState(page.body ?? "");
  const [bodyShow, setBodyShow] = useState(page.body ?? "");
  const [allPoducts, setAllproducts] = useState([]);
  const [selectedProductItems, setSelectedProductItems] = useState([]);


  // console.log("products", products)
  console.log("page", page)

  const [stepTitle, setStepTitle] = useState("");
  const [stepTitleError, setStepTitleError] = useState(false);
  const [stepTypeError, setStepTipeError] = useState(false);
  const [selectedStepType, setSelectedStepType] = useState('products');
  const [discountType, setDiscountType] = useState('');
  const [descountPercent, setDescountPercent] = useState('');
  const [discountMinimumValue, setDiscountMinimumValue] = useState('');
  const [discountAddedArry, setDiscountAddedArry] = useState([]);
  const [discountFildError, setDiscountFildError] = useState(false)

  const handleSelectChange = useCallback(
    (value) => setSelectedStepType(value),
    [],
  );

  const options = [
    { label: 'Select Step type', value: '' },
    { label: 'Products', value: 'products' },
    { label: 'Form', value: 'form' },
  ];




  const handleSelectChangDiscountType = useCallback(
    (value) => setDiscountType(value),
    [],
  );

  const discountTypeOptions = [
    { label: 'Select discount type', value: '' },
    { label: 'Total Amount', value: 'Total Amount' },
    { label: 'Total Quantity', value: 'Total Quantity' },
  ];

  const dataS = [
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
      type: 'form',
      title: 'Step 5: Personalize Message',
      fields: [
        { label: "From", placeholder: "Enter the sender’s name", name: "from" },
        { label: "To", placeholder: "Enter the recipient’s name", name: "to" },
        { label: "Gift message", placeholder: "Write your message", name: "message", type: "textarea" }
      ]
    }
  ]


  const addStep = () => {
    if (stepTitle == '') {
      return setStepTitleError(true)
    }
    if (selectedStepType == '') {
      return setStepTipeError(true)
    }

    if (selectedStepType == 'products') {
      setMainPageObj([...mainPageObj, { type: selectedStepType, title: stepTitle, items: selectedProductItems }])
      setSelectedProductItems([])
    }
    if (selectedStepType == 'form') {


      const isDuplicate = mainPageObj.some(objr => objr.type === 'form');
      if (isDuplicate) {
        alert('Try To Duplicate form its alrady added !');
        return null; // Or alert('Duplicate min value');
      }

      setMainPageObj([...mainPageObj, {
        type: selectedStepType, title: stepTitle, fields: [
          { label: "From", placeholder: "Enter the sender’s name", name: "from" },
          { label: "To", placeholder: "Enter the recipient’s name", name: "to" },
          { label: "Gift message", placeholder: "Write your message", name: "message", type: "textarea" }
        ]
      }])
      setSelectedProductItems([])
    }

    console.log("mainPageObj items", mainPageObj)
    setStepTitle('');
    setSelectedStepType('')
    shopify.saveBar.show('my-save-bar')
  }

  // const deleteSetp = (index) => {
  //    delete mainPageObj[index]
  // }
  const deleteStep = (index) => {
    setMainPageObj((prev) => prev.filter((_, i) => i !== index));
  };

  // console.log(mainPageObj)
  useEffect(() => {
    setAllproducts(products.edges)
  }, []);

  // add items v1 -------------------------------------
  // const addItemsFun = (product) => {
  //   // console.log("products items",products)
  //   setSelectedProductItems([...selectedProductItems, { id: parseInt(`${product.node.variants.nodes[0].id}`.split('/')[4]), name: `${product.node.handle}`, description: "Creative, artistic", price: parseFloat(`${product.node.variants.nodes[0].price}`), image: `${product.node.images.nodes[0].url}`, productVarientId: `${product.node.variants.nodes[0].id}`, productId: `${product.node.id}`, descountPresentage: descountPercent }])
  // }
  // ------------------------v2--------------------

  const addItemsFun = (product) => {
    const variantId = product.node.variants.nodes[0].id;

    setSelectedProductItems((prev) => {
      const exists = prev.some((item) => item.productVarientId === variantId);

      if (exists) {
        // remove item
        return prev.filter((item) => item.productVarientId !== variantId);
      } else {
        // add item
        return [
          ...prev,
          {
            id: parseInt(`${variantId}`.split("/")[4]),
            name: product.node.handle,
            description: "Creative, artistic",
            price: parseFloat(product.node.variants.nodes[0].price),
            image: product.node.images.nodes[0]?.url,
            productVarientId: variantId,
            productId: product.node.id,
            descountPresentage: descountPercent,
          },
        ];
      }
    });
  };
  // -------------------------------------------------------------

  const updatePageFun = () => {
    console.log(title, body)
    const formData = new FormData();
    formData.append("title", title);
    formData.append("body", JSON.stringify(mainPageObj));
    formData.append("discountType", discountType);
    formData.append("discountAddedArry", JSON.stringify(discountAddedArry));
    fetcher.submit(formData, { method: "post", encType: "multipart/form-data" });
  }

  const shopify = useAppBridge();

  const handleSave = () => {
    console.log('Saving');
    shopify.saveBar.hide('my-save-bar');
    updatePageFun();
  };

  const handleDiscard = () => {
    console.log('Discarding');
    shopify.saveBar.hide('my-save-bar');
  };

  const addDiscountFun = () => {

    if (discountType == '') {
      // alert('descountPercent is blank')
      setDiscountFildError(true)
      return null;
    }
    if (descountPercent == '') {
      // alert('descountPercent is blank')
      setDiscountFildError(true)
      return null;
    }
    if (discountMinimumValue == '') {
      // alert('discountMinimumValue is blank')
      setDiscountFildError(true)
      return null; ``
    }
    const isDuplicate = discountAddedArry.some(item => item.min === discountMinimumValue);
    if (isDuplicate) {
      // You can show an alert or return null if you don't want to add duplicates
      alert('Try To Duplicate Discount Minimum Value !');
      return null; // Or alert('Duplicate min value');
    }


    setDiscountAddedArry([...discountAddedArry, { min: discountMinimumValue, dsp: descountPercent }])

    setDescountPercent('');
    setDiscountMinimumValue('');

    //     console.log("discountType", discountType)
    // console.log("descountPercent", descountPercent)
    // console.log("discountMinimumValue", discountMinimumValue)
    // console.log("arry oof discount ", { discountType: discountType, min: discountMinimumValue, dsp: descountPercent })
    //   console.log("ddfffaarr", [...discountAddedArry, { min: discountMinimumValue, dsp: descountPercent }])
  }


  return (<>
    <Page title="Edit Page">
      <TitleBar title="Edit Page" />
      <SaveBar id="my-save-bar">
        <button variant="primary" onClick={handleSave}></button>
        <button onClick={handleDiscard}></button>
      </SaveBar>

      <Layout>

        <Layout.Section>

          <Card>
            <h1 style={{ textAlign: "center" }}> <b> Make your Step</b> </h1>

            <TextField
              label=" Step Title"
              value={stepTitle}
              onChange={setStepTitle}
              onFocus={() => setStepTitleError(false)}
              name="title"
              autoComplete="off"
            />
            {stepTitleError ? <p style={{ color: "red" }}> Fill This Feild</p> : null}
            <Select
              label="Step Type"
              options={options}
              onChange={handleSelectChange}
              onFocus={() => setStepTipeError(false)}
              value={selectedStepType}
            />
            {stepTypeError ? <p style={{ color: "red" }}> Fill This Feild</p> : null}

            <br />
            {selectedStepType == "products" ?

              <div >
                <h1 style={{ textAlign: "center" }}> <b> Products</b> </h1>
                <br />
                {/* vi1 of add items------------- */}

                {/* {allPoducts?.map((product, index) => (
                  <p key={index}>  <input type="checkbox" onClick={() => addItemsFun(product)} />  <img src={product.node.images.nodes[0]?.url} width={'50px'} /> {product.node.handle}   price :  {product.node.variants.nodes[0].price}  <hr /> </p>
                ))} */}
                {/* v2------------------------ */}
                {allPoducts?.map((product, index) => {
                  const variantId = product.node.variants.nodes[0].id;

                  return (
                    <p key={index}>
                      <input
                        type="checkbox"
                        checked={selectedProductItems.some(
                          (item) => item.productVarientId === variantId
                        )}
                        onChange={() => addItemsFun(product)}
                      />
                      <img
                        src={product.node.images.nodes[0]?.url}
                        width="50px"
                        alt={product.node.handle}
                      />{" "}
                      {product.node.handle} price: {product.node.variants.nodes[0].price}
                      <hr />
                    </p>
                  );
                })}

              </div>

              : null
            }



            <div style={{ marginTop: "20px" }}>
              <p style={{ textAlign: "end", marginBottom: "20px" }}>
                <Button onClick={addStep} variant="primary" tone="success">Add Step</Button>
                {/* <Button onClick={() => console.log("mainPageObj", mainPageObj)} variant="primary">Add mainPageObj</Button>
                <Button onClick={() => console.log("selectedProductItems", selectedProductItems)} variant="primary">Add selectedProductItems</Button> */}

              </p>
            </div>

          </Card>

          <br />


          {mainPageObj?.map((step, index) => (
            <>
              <Card>
                <div key={index}>
                  <Text variant="headingMd" as="h2" alignment="center">
                    Step {index + 1}
                  </Text >
                  <p> Type : -  {step.type}</p>
                  <p> Title : -  {step.title}</p>
                  <p style={{ textAlign: "end", marginBottom: "20px" }}>
                    <Button variant="primary" onClick={() => deleteStep(index)} tone="critical"> Delete Step</Button>
                  </p>
                </div>
              </Card>
              <br />
            </>
          ))}

          <br />


          {/* <Card>
                        <div dangerouslySetInnerHTML={{ __html: bodyShow }} />
                    </Card> */}
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <Card padding="400">
            {/* <Form method="post"> */}
            <TextField
              label=" Page Title"
              value={title}
              onChange={setTitle}
              name="title"
              autoComplete="off"
            />
            <TextField
              label="Handle"
              value={handle}
              onChange={setHandle}
              name="handle"
              autoComplete="off"
              disabled
            />





            <div style={{ marginTop: "20px" }}>
              <p style={{ textAlign: "end", marginBottom: "20px" }}>
                {/* <Button onClick={updatePageFun} variant="primary">
                  Save Changes
                </Button> */}
                <Link onClick={handleDiscard} url="/app/allCreatedPages"><Button variant="secondary">
                  Cancel
                </Button></Link>
              </p>
            </div>
            {/* </Form> */}


            <Select
              label="Discount Type"
              options={discountTypeOptions}
              onChange={handleSelectChangDiscountType}
              onFocus={() => setDiscountFildError(false)}
              value={discountType}
              disabled={discountType != ""}
            />


            <TextField
              label="Minimum Value"
              value={discountMinimumValue}
              onChange={setDiscountMinimumValue}
              name="handle"
              autoComplete="off"
              type="number"
              onFocus={() => setDiscountFildError(false)}
            />

            <TextField
              label="Set Discount %"
              value={descountPercent}
              onChange={setDescountPercent}
              name="handle"
              autoComplete="off"
              type="number"
              onFocus={() => setDiscountFildError(false)}
            />

            {discountFildError ? <div style={{ color: "red", margin: "5%" }}> Please fill all feilds </div> : null}



            <div style={{ marginTop: "20px" }}>
              <p style={{ textAlign: "end", marginBottom: "20px" }}>
                <ButtonGroup >
                  <Button onClick={addDiscountFun} variant="primary" tone="success">Add Discount</Button>
                  <Button onClick={() => { setDiscountType(''), setDiscountAddedArry([]), setDiscountFildError(false) }} variant="primary" tone="critical">Reset</Button>
                </ButtonGroup>
              </p>
            </div>
            {/* <Button onClick={()=>console.log('descountPercent',descountPercent)}>sdff</Button> */}


          </Card>
          <br></br>
          {discountType ? <Card> Discount Type : {discountType}</Card> : null}
          {discountAddedArry.map((discount) => (
            <>
              <br></br>
              <Card>
                <p> Minmum Value {discount.min}  and Discount {discount.dsp} % </p>
              </Card>
            </>
          ))
          }
          <br></br>
          <br></br>


        </Layout.Section>
        {/* <Layout.Section>
          <Card>
            <PageBody body={page.body} />
          </Card>
        </Layout.Section> */}



      </Layout>

    </Page>
  </>
  );
}





function PageBody({ body }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create a DOM parser
    const parser = new DOMParser();
    const doc = parser.parseFromString(body, "text/html");

    // Clear old content
    containerRef.current.innerHTML = "";

    // Append all non-script nodes
    Array.from(doc.body.childNodes).forEach(node => {
      if (node.tagName !== "SCRIPT") {
        containerRef.current.appendChild(node.cloneNode(true));
      }
    });

    // Append and execute scripts
    doc.querySelectorAll("script").forEach(oldScript => {
      const newScript = document.createElement("script");
      if (oldScript.src) {
        newScript.src = oldScript.src;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      newScript.async = false;
      containerRef.current.appendChild(newScript);
    });

    if (typeof window.renderStep === "function") {
      window.renderStep();
    }
  }, [body]);

  return <div ref={containerRef}></div>;
}
