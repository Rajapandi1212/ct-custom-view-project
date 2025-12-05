import { useCustomViewContext } from "@commercetools-frontend/application-shell-connectors";
import { useQuery } from '@apollo/client/react';
import { GRAPHQL_TARGETS } from '@commercetools-frontend/constants';
import FETCH_PRODUCT from './fetch-product.ctp.graphql';
import FETCH_CARTS from './fetch-carts-by-product.ctp.graphql';
import { ContentNotification } from "@commercetools-uikit/notifications";
import Text from '@commercetools-uikit/text';
import { getErrorMessage } from "../../helpers";
import LoadingSpinner from "@commercetools-uikit/loading-spinner";
import Spacings from "@commercetools-uikit/spacings";
import DataTable from '@commercetools-uikit/data-table';


interface CartRow {
  id: string;
  customerEmail: string;
  totalPrice: string;
  itemCount: number;
  variantSku: string;
  quantity: number;
}

const CartInfo = ({ productId }: { productId: string }) => {
  // Add validation to ensure productId is provided
  if (!productId) {
    return <Text.Detail>Error: No product ID provided</Text.Detail>;
  }

  const { data, loading, error } = useQuery(FETCH_CARTS, {
    variables: { 
      where: `lineItems(productId="${productId}")`,
      limit: 10
    },
    context: {
      target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM,
    },
    skip: !productId,  // Skip the query if productId is not available
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <Text.Detail>{getErrorMessage(error)}</Text.Detail>;
  if (!data?.carts?.results?.length) return <Text.Detail>No carts found with this product</Text.Detail>;

  const columns = [
    { key: 'id', label: 'Cart ID' },
    { key: 'customerEmail', label: 'Customer' },
    { key: 'variantSku', label: 'Variant SKU' },
    { key: 'quantity', label: 'Qty' },
    { key: 'totalPrice', label: 'Cart Total' },
    { key: 'itemCount', label: 'Total Items' },
  ];

  // Flatten the results to show each line item as a separate row
  const rows: CartRow[] = [];
  data.carts.results.forEach((cart: {
    id: string;
    lineItems: Array<{
      productId: string;
      variant: { sku: string };
      quantity: number;
    }>;
    customerEmail?: string | null;
    totalPrice?: { centAmount: number; currencyCode: string } | null;
  }) => {
    cart.lineItems
      .filter(item => item.productId === productId)
      .forEach(item => {
        rows.push({
          id: cart.id,
          customerEmail: cart.customerEmail || 'Anonymous',
          variantSku: item.variant?.sku || 'N/A',
          quantity: item.quantity,
          totalPrice: cart.totalPrice ? `${(cart.totalPrice.centAmount / 100).toFixed(2)} ${cart.totalPrice.currencyCode}` : 'N/A',
          itemCount: cart.lineItems.reduce((sum, i) => sum + i.quantity, 0),
        });
      });
  });

  return (
    <Spacings.Stack scale="m">
      <Text.Subheadline as="h4">Carts containing this product</Text.Subheadline>
      <DataTable<CartRow>
        columns={columns}
        rows={rows}
        itemRenderer={(item, column) => item[column.key as keyof CartRow]}
      />
    </Spacings.Stack>
  );
};

const Poc = () => {
  const { hostUrl } = useCustomViewContext(
    (context) => ({
      hostUrl: context.hostUrl
    })
  );
  
  const url = new URL(hostUrl);
  const productId = url.pathname.split("/")[3];
  
  const { data: { product } = {}, loading, error } = useQuery(
    FETCH_PRODUCT,
    {
      variables: {
        id: productId,
      },
      context: {
        target: GRAPHQL_TARGETS.COMMERCETOOLS_PLATFORM,
      },
    }
  );
  
  if (error) {
    return (
      <ContentNotification type="error">
        <Text.Body>{getErrorMessage(error)}</Text.Body>
      </ContentNotification>
    );
  }

  if (!loading && !product?.id) {
    return (
      <ContentNotification type="info">
        <Text.Body>Product not found</Text.Body>
      </ContentNotification>
    );
  }


  return (
    <Spacings.Stack scale="m">
      {loading && <LoadingSpinner />}
      <Text.Headline as="h2">Product Info</Text.Headline>
      <Text.Body>{`This product has ${product?.skus.length} SKUs.`}</Text.Body>
      <Text.Body>{`This product version is ${product?.version}`}</Text.Body>
      <Text.Body>{`This product has ${product?.masterData?.hasStagedChanges ? 'staged changes' : 'no staged changes'}`}</Text.Body>
      
      {productId && (
        <Spacings.Stack scale="m">
          <CartInfo productId={productId} />
        </Spacings.Stack>
      )}
    </Spacings.Stack>
  );
};

Poc.displayName = 'Poc';

export default Poc;